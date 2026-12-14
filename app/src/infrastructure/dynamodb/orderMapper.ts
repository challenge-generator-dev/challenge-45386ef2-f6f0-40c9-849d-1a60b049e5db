import type { Order, OrderItem } from '../../domain/Order';

export interface DynamoOrderItemRecord {
  productId: string;
  quantity: number;
  unitPrice: number;
  [attribute: string]: unknown;
}

export interface OrderRecord {
  orderId: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  items: DynamoOrderItemRecord[];
  total: number;
  [attribute: string]: unknown;
}

export type OrderRecordInput = OrderRecord | Record<string, unknown>;
export type DynamoOrderRecord = OrderRecord;
export type OrderPersistenceRecord = OrderRecord;
export type OrderDynamoRecord = OrderRecord;
export type OrderItemRecord = DynamoOrderItemRecord;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function readNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function calculateTotal(items: readonly OrderItem[]): number {
  const total = items.reduce(
    (accumulator, item) => accumulator + item.quantity * item.unitPrice,
    0,
  );
  return roundMoney(total);
}

function mapOrderItem(value: unknown): OrderItem | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const productId = readString(value.productId);
  const quantity = readNumber(value.quantity);
  const unitPrice = readNumber(value.unitPrice);

  if (
    productId === undefined ||
    quantity === undefined ||
    !Number.isInteger(quantity) ||
    quantity <= 0 ||
    unitPrice === undefined ||
    unitPrice < 0
  ) {
    return undefined;
  }

  return {
    productId,
    quantity,
    unitPrice: roundMoney(unitPrice),
  };
}

function mapOrderItems(value: unknown): OrderItem[] | undefined {
  if (!Array.isArray(value) || value.length === 0) {
    return undefined;
  }

  const items: OrderItem[] = [];
  const productIds = new Set<string>();

  for (const rawItem of value) {
    const item = mapOrderItem(rawItem);
    if (item === undefined || productIds.has(item.productId)) {
      return undefined;
    }
    productIds.add(item.productId);
    items.push(item);
  }

  return items;
}

/**
 * Traduce entre la entidad Order y el registro persistido en DynamoDB.
 * No aplica reglas de negocio: solo normaliza forma y tipos.
 */
export class OrderMapper {
  public toRecord(order: Order): OrderRecord {
    const items = Array.isArray(order.items)
      ? order.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: roundMoney(item.unitPrice),
        }))
      : [];

    const total = Number.isFinite(order.total)
      ? roundMoney(order.total)
      : calculateTotal(items);

    return {
      orderId: order.orderId,
      status: order.status,
      createdAt: order.createdAt,
      ...(typeof order.updatedAt === 'string' && order.updatedAt.trim().length > 0
        ? { updatedAt: order.updatedAt }
        : {}),
      items,
      total,
    };
  }

  public toDomain(record: OrderRecordInput): Order | undefined {
    if (!isRecord(record)) {
      return undefined;
    }

    const orderId = readString(record.orderId);
    const rawStatus = readString(record.status);
    const createdAt = readString(record.createdAt);
    const updatedAt = readString(record.updatedAt);
    const items = mapOrderItems(record.items);
    const persistedTotal = readNumber(record.total);

    if (
      orderId === undefined ||
      rawStatus === undefined ||
      !isOrderStatusValue(rawStatus) ||
      createdAt === undefined ||
      items === undefined ||
      persistedTotal === undefined ||
      persistedTotal < 0
    ) {
      return undefined;
    }

    const order: Order = {
      orderId,
      status: rawStatus,
      createdAt,
      items,
      total: roundMoney(persistedTotal),
    };

    if (updatedAt !== undefined) {
      order.updatedAt = updatedAt;
    }

    return order;
  }
}

function isOrderStatusValue(value: string): value is Order['status'] {
  return value === 'PENDING' || value === 'CONFIRMED' || value === 'SHIPPED' || value === 'CANCELLED';
}

export const orderMapper = new OrderMapper();

export function mapOrderToRecord(order: Order): OrderRecord {
  return orderMapper.toRecord(order);
}

export function mapRecordToOrder(record: OrderRecordInput): Order | undefined {
  return orderMapper.toDomain(record);
}

export default orderMapper;