import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { GetOrder } from '../application/GetOrder';
import { UpdateOrder } from '../application/UpdateOrder';
import type { Order } from '../domain/Order';
import { OrderNotFoundError, OrderValidationError, PersistenceError } from '../domain/OrderErrors';
import { DynamoOrderStore } from '../infrastructure/dynamodb/DynamoOrderStore';

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'order-1',
    status: 'PENDING',
    createdAt: '2026-01-01T00:00:00.000Z',
    items: [{ productId: 'product-1', quantity: 2, unitPrice: 10 }],
    total: 20,
    ...overrides,
  };
}

function buildDynamoItem(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    orderId: 'order-1',
    status: 'PENDING',
    createdAt: '2026-01-01T00:00:00.000Z',
    items: [{ productId: 'product-1', quantity: 2, unitPrice: 10 }],
    total: 20,
    ...overrides,
  };
}

function createStore(send: jest.Mock): DynamoOrderStore {
  return new DynamoOrderStore({ dynamoClient: { send }, tableName: 'orders-table' });
}

describe('GetOrder', () => {
  it('returns an existing order', async () => {
    const order = buildOrder();
    const reader = { get: jest.fn().mockResolvedValue(order) };
    const useCase = new GetOrder(reader);

    await expect(useCase.execute('order-1')).resolves.toBe(order);
    expect(reader.get).toHaveBeenCalledWith('order-1');
  });

  it('throws not found for an unknown id', async () => {
    const reader = { get: jest.fn().mockResolvedValue(null) };
    const useCase = new GetOrder(reader);

    const error = await useCase.execute('missing-order').then(
      () => null,
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(OrderNotFoundError);
    expect((error as OrderNotFoundError).orderId).toBe('missing-order');
  });

  it('does not hide repository failures', async () => {
    const failure = new PersistenceError('fallo de lectura');
    const reader = { get: jest.fn().mockRejectedValue(failure) };
    const useCase = new GetOrder(reader);

    await expect(useCase.execute('order-1')).rejects.toBe(failure);
  });
});

describe('UpdateOrder', () => {
  it('updates mutable fields of an existing order', async () => {
    const updatedOrder = buildOrder({ status: 'CONFIRMED' });
    const updater = { update: jest.fn().mockResolvedValue(updatedOrder) };
    const useCase = new UpdateOrder(updater);

    const result = await useCase.execute('order-1', {
      expectedStatus: 'PENDING',
      status: 'CONFIRMED',
    });

    expect(result).toBe(updatedOrder);
    expect(updater.update).toHaveBeenCalledWith(
      'order-1',
      expect.objectContaining({ status: 'CONFIRMED' }),
    );
  });

  it('rejects an empty patch', async () => {
    const updater = { update: jest.fn() };
    const useCase = new UpdateOrder(updater);

    await expect(
      useCase.execute('order-1', { expectedStatus: 'PENDING' }),
    ).rejects.toBeInstanceOf(OrderValidationError);
    expect(updater.update).not.toHaveBeenCalled();
  });

  it('rejects an invalid status transition', async () => {
    const repository = {
      findById: jest.fn().mockResolvedValue(buildOrder({ status: 'CANCELLED' })),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    const useCase = new UpdateOrder(repository);

    await expect(
      useCase.execute('order-1', { expectedStatus: 'CANCELLED', status: 'PENDING' }),
    ).rejects.toThrow(/transici|transition|CANCELLED|PENDING/i);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('propagates not found when the order does not exist', async () => {
    const failure = new OrderNotFoundError('order-1');
    const updater = { update: jest.fn().mockRejectedValue(failure) };
    const useCase = new UpdateOrder(updater);

    await expect(
      useCase.execute('order-1', { expectedStatus: 'PENDING', status: 'CONFIRMED' }),
    ).rejects.toBe(failure);
  });
});

describe('DynamoOrderStore', () => {
  it('reads and maps an item to an order', async () => {
    const send = jest.fn().mockResolvedValue({ Item: buildDynamoItem() });
    const store = createStore(send);

    const order = await store.get('order-1');

    expect(order).toEqual(buildOrder());
    const command = send.mock.calls[0][0];
    expect(command).toBeInstanceOf(GetCommand);
    expect(command.input).toEqual({
      TableName: 'orders-table',
      Key: { orderId: 'order-1' },
    });
  });

  it('returns null when the item is absent', async () => {
    const send = jest.fn().mockResolvedValue({});
    const store = createStore(send);

    await expect(store.get('missing-order')).resolves.toBeNull();
  });

  it('updates and returns the new attributes', async () => {
    const send = jest.fn().mockResolvedValue({
      Attributes: buildDynamoItem({
        status: 'CONFIRMED',
        updatedAt: '2026-01-02T00:00:00.000Z',
      }),
    });
    const store = createStore(send);

    const order = await store.update('order-1', {
      expectedStatus: 'PENDING',
      status: 'CONFIRMED',
    });

    expect(order.status).toBe('CONFIRMED');
    expect(order.orderId).toBe('order-1');

    const command = send.mock.calls[0][0];
    expect(command).toBeInstanceOf(UpdateCommand);
    expect(command.input).toEqual(
      expect.objectContaining({
        TableName: 'orders-table',
        Key: { orderId: 'order-1' },
        ConditionExpression: 'attribute_exists(orderId)',
        ReturnValues: 'ALL_NEW',
      }),
    );
    expect(command.input.UpdateExpression).toContain('#status = :status');
    expect(command.input.ExpressionAttributeValues).toEqual(
      expect.objectContaining({ ':status': 'CONFIRMED' }),
    );
  });

  it('maps conditional failure on update to not found', async () => {
    const conditionalFailure = new ConditionalCheckFailedException({
      message: 'The conditional request failed',
      $metadata: {},
    });
    const send = jest.fn().mockRejectedValue(conditionalFailure);
    const store = createStore(send);

    await expect(
      store.update('missing-order', { expectedStatus: 'PENDING', status: 'CONFIRMED' }),
    ).rejects.toBeInstanceOf(OrderNotFoundError);
  });

  it('wraps client failures', async () => {
    const failure = new Error('socket hang up');
    const send = jest.fn().mockRejectedValue(failure);
    const store = createStore(send);

    const readError = await store.get('order-1').then(
      () => null,
      (caught: unknown) => caught,
    );
    expect(readError).toBeInstanceOf(PersistenceError);
    expect((readError as PersistenceError).cause).toBe(failure);

    await expect(
      store.update('order-1', { expectedStatus: 'PENDING', status: 'CONFIRMED' }),
    ).rejects.toBeInstanceOf(PersistenceError);
  });
});