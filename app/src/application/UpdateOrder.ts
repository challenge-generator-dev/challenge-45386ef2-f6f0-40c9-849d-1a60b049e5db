// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Order,
  OrderItem,
  OrderItemInput,
  OrderStatus,
  UpdateOrderInput,
} from '../domain/Order';
import {
  OrderConcurrencyError,
  OrderNotFoundError,
  OrderValidationError,
} from '../domain/OrderErrors';
import { OrderRepository } from '../domain/OrderPorts';

export interface OrderUpdater {
  update(orderId: string, patch: UpdateOrderInput): Promise<Order>;
}

type OrderUpdatePort = OrderUpdater | OrderRepository;

const ORDER_STATUSES: readonly OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'CANCELLED',
];

const ORDER_STATUS_TRANSITIONS: Record<
  OrderStatus,
  readonly OrderStatus[]
> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: [],
  CANCELLED: [],
};

export class UpdateOrder {
  private readonly orderUpdater: OrderUpdatePort;

  constructor(orderUpdater: OrderUpdatePort) {
    this.orderUpdater = orderUpdater;
  }

  async execute(
    orderId: string,
    patch: UpdateOrderInput,
  ): Promise<Order> {
    throw new Error('TODO(reto): execute');
  }

  private async executeWithRepository(
    repository: OrderRepository,
    orderId: string,
    patch: UpdateOrderInput,
  ): Promise<Order> {
    throw new Error('TODO(reto): executeWithRepository');
  }

  private normalizeOrderId(orderId: string): string {
    throw new Error('TODO(reto): normalizeOrderId');
  }

  private normalizePatch(patch: UpdateOrderInput): UpdateOrderInput {
    throw new Error('TODO(reto): normalizePatch');
  }

  private normalizeItems(items: OrderItemInput[]): OrderItem[] {
    throw new Error('TODO(reto): normalizeItems');
  }

  private assertValidTransition(
    from: OrderStatus,
    to: OrderStatus,
  ): void {
    throw new Error('TODO(reto): assertValidTransition');
  }

  private isOrderStatus(value: string): value is OrderStatus {
    throw new Error('TODO(reto): isOrderStatus');
  }

  private isRepository(
    port: OrderUpdatePort,
  ): port is OrderRepository {
    throw new Error('TODO(reto): isRepository');
  }

  private calculateTotal(items: OrderItem[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private roundMoney(value: number): number {
    throw new Error('TODO(reto): roundMoney');
  }
}

export default UpdateOrder;