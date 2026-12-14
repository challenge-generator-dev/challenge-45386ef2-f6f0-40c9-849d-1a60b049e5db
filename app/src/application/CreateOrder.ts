// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { randomUUID } from 'crypto';

import {
  CreateOrderInput,
  Order,
  OrderItem,
  OrderItemInput,
  OrderStatus,
} from '../domain/Order';
import { OrderValidationError } from '../domain/OrderErrors';
import { OrderWriter } from '../domain/OrderPorts';

type OrderCreationWriter =
  | Pick<OrderWriter, 'save'>
  | { put(order: Order): Promise<void> };

const INITIAL_ORDER_STATUS: OrderStatus = 'PENDING';

export class CreateOrder {
  private readonly orderWriter: OrderCreationWriter;

  constructor(orderWriter: OrderCreationWriter) {
    this.orderWriter = orderWriter;
  }

  async execute(input: CreateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): execute');
  }

  private resolveOrderId(orderId: string | undefined): string {
    throw new Error('TODO(reto): resolveOrderId');
  }

  private normalizeItems(items: OrderItemInput[]): OrderItem[] {
    throw new Error('TODO(reto): normalizeItems');
  }

  private calculateTotal(items: OrderItem[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private roundMoney(value: number): number {
    throw new Error('TODO(reto): roundMoney');
  }
}

export default CreateOrder;