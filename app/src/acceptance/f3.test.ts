import { DeleteOrder } from '../application/DeleteOrder';
import { OrderNotFoundError, OrderValidationError, PersistenceError } from '../domain/OrderErrors';

describe('DeleteOrder', () => {
  it('deletes an existing order', async () => {
    const orderDeleter = { delete: jest.fn().mockResolvedValue(true) };
    const useCase = new DeleteOrder(orderDeleter);

    await expect(useCase.execute('order-1')).resolves.toBeUndefined();
    expect(orderDeleter.delete).toHaveBeenCalledWith('order-1');
  });

  it('throws not found when nothing was deleted', async () => {
    const orderDeleter = { delete: jest.fn().mockResolvedValue(false) };
    const useCase = new DeleteOrder(orderDeleter);

    const error = await useCase.execute('missing-order').then(
      () => null,
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(OrderNotFoundError);
    expect((error as OrderNotFoundError).orderId).toBe('missing-order');
    expect(orderDeleter.delete).toHaveBeenCalledWith('missing-order');
  });

  it.each(['', '   '])('rejects an empty order id (%p)', async (invalidId) => {
    const orderDeleter = { delete: jest.fn() };
    const useCase = new DeleteOrder(orderDeleter);

    await expect(useCase.execute(invalidId)).rejects.toBeInstanceOf(OrderValidationError);
    expect(orderDeleter.delete).not.toHaveBeenCalled();
  });

  it('propagates persistence failures', async () => {
    const failure = new PersistenceError('fallo de borrado');
    const orderDeleter = { delete: jest.fn().mockRejectedValue(failure) };
    const useCase = new DeleteOrder(orderDeleter);

    await expect(useCase.execute('order-1')).rejects.toBe(failure);
  });
});