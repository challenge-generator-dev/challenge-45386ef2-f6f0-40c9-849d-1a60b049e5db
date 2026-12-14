// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Order } from '../domain/Order';
import {
  OrderNotFoundError,
  OrderValidationError,
} from '../domain/OrderErrors';
import { OrderReader } from '../domain/OrderPorts';

type OrderReaderByGet = {
  get(orderId: string): Promise<Order | null>;
};

type OrderReaderPort = OrderReader | OrderReaderByGet;

export class GetOrder {
  private readonly orderReader: OrderReaderPort;

  constructor(orderReader: OrderReaderPort) {
    this.orderReader = orderReader;
  }

  async execute(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): execute');
  }

  private async findOrder(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findOrder');
  }
}

export default GetOrder;