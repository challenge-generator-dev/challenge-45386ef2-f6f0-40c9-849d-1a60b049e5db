// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderDeleter } from '../domain/OrderPorts';
import { OrderNotFoundError, OrderValidationError } from '../domain/OrderErrors';

// El caso de uso interpreta el resultado del puerto: true o void significa
// borrado aplicado y false significa que no existía ninguna orden con ese id.
export interface OrderDeleterPort {
  delete(orderId: string): Promise<boolean | void>;
}

export class DeleteOrder {
  private readonly orderDeleter: OrderDeleter | OrderDeleterPort;

  constructor(orderDeleter: OrderDeleter | OrderDeleterPort) {
    if (!orderDeleter || typeof orderDeleter.delete !== 'function') {
      throw new Error('DeleteOrder requiere un puerto OrderDeleter.');
    }
    this.orderDeleter = orderDeleter;
  }

  async execute(orderId: string): Promise<void> {
    throw new Error('TODO(reto): execute');
  }
}