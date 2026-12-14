import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { PutCommand } from '@aws-sdk/lib-dynamodb';

import { CreateOrder } from '../application/CreateOrder';
import { Order } from '../domain/Order';
import {
  OrderAlreadyExistsError,
  OrderValidationError,
  PersistenceError,
} from '../domain/OrderErrors';
import { OrderWriter } from '../domain/OrderPorts';
import { DynamoOrderWriter } from '../infrastructure/dynamodb/DynamoOrderWriter';

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'order-123',
    status: 'PENDING',
    createdAt: '2025-01-15T10:00:00.000Z',
    items: [
      { productId: 'product-1', quantity: 2, unitPrice: 10 },
      { productId: 'product-2', quantity: 1, unitPrice: 5.5 },
    ],
    total: 25.5,
    ...overrides,
  };
}

async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Expected the operation to reject');
}

describe('CreateOrder', () => {
  it('creates and persists a valid order', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const writer = { save } as unknown as OrderWriter;
    const useCase = new CreateOrder(writer);

    const order = await useCase.execute({
      orderId: 'order-100',
      items: [
        { productId: 'product-1', quantity: 2, unitPrice: 10 },
        { productId: 'product-2', quantity: 1, unitPrice: 5.5 },
      ],
    });

    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(order);
    expect(order).toMatchObject({
      orderId: 'order-100',
      status: 'PENDING',
      total: 25.5,
      items: [
        { productId: 'product-1', quantity: 2, unitPrice: 10 },
        { productId: 'product-2', quantity: 1, unitPrice: 5.5 },
      ],
    });
    expect(typeof order.createdAt).toBe('string');
  });

  it('rejects an order without items', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const writer = { save } as unknown as OrderWriter;
    const useCase = new CreateOrder(writer);

    await expect(
      useCase.execute({ orderId: 'order-empty', items: [] }),
    ).rejects.toBeInstanceOf(OrderValidationError);

    expect(save).not.toHaveBeenCalled();
  });

  it('rejects a non-positive total', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const writer = { save } as unknown as OrderWriter;
    const useCase = new CreateOrder(writer);

    await expect(
      useCase.execute({
        orderId: 'order-zero',
        items: [{ productId: 'product-free', quantity: 1, unitPrice: 0 }],
      }),
    ).rejects.toBeInstanceOf(OrderValidationError);

    expect(save).not.toHaveBeenCalled();
  });

  it('propagates a duplicate order id', async () => {
    const duplicateError = new OrderAlreadyExistsError('order-duplicated');
    const save = jest.fn().mockRejectedValue(duplicateError);
    const writer = { save } as unknown as OrderWriter;
    const useCase = new CreateOrder(writer);

    const execution = useCase.execute({
      orderId: 'order-duplicated',
      items: [{ productId: 'product-1', quantity: 1, unitPrice: 20 }],
    });

    await expect(execution).rejects.toBe(duplicateError);
    expect(save).toHaveBeenCalledTimes(1);
  });
});

describe('DynamoOrderWriter', () => {
  it('writes the order with a conditional put', async () => {
    const send = jest.fn().mockResolvedValue({});
    const writer = new DynamoOrderWriter({
      dynamoClient: { send },
      tableName: 'orders-test',
    });
    const order = buildOrder();

    await writer.put(order);

    expect(send).toHaveBeenCalledTimes(1);
    const command = send.mock.calls[0][0] as PutCommand;
    expect(command).toBeInstanceOf(PutCommand);

    const input = command.input as {
      TableName: string;
      Item: Record<string, unknown>;
      ConditionExpression: string;
    };

    expect(input.TableName).toBe('orders-test');
    expect(input.ConditionExpression).toBe(
      'attribute_not_exists(orderId)',
    );
    expect(input.Item).toMatchObject({
      orderId: order.orderId,
      status: order.status,
      createdAt: order.createdAt,
      total: order.total,
      items: order.items,
    });
  });

  it('maps conditional check failure to duplicate order', async () => {
    const conditionalError = new ConditionalCheckFailedException({
      message: 'The conditional request failed',
      $metadata: {},
    });
    const send = jest.fn().mockRejectedValue(conditionalError);
    const writer = new DynamoOrderWriter({
      dynamoClient: { send },
      tableName: 'orders-test',
    });

    const error = await captureError(writer.put(buildOrder()));

    expect(error).toBeInstanceOf(OrderAlreadyExistsError);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('wraps unexpected client failures', async () => {
    const networkError = new Error('Network connection lost');
    const send = jest.fn().mockRejectedValue(networkError);
    const writer = new DynamoOrderWriter({
      dynamoClient: { send },
      tableName: 'orders-test',
    });

    const error = await captureError(writer.put(buildOrder()));

    expect(error).toBeInstanceOf(PersistenceError);
    expect((error as Error).cause).toBe(networkError);
    expect(send).toHaveBeenCalledTimes(1);
  });
});