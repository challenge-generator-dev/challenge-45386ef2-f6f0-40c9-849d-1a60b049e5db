// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  InvalidOrderStatusTransitionError,
  OrderConcurrencyError,
  OrderValidationError,
} from './OrderErrors';

/** Estados posibles de una orden dentro del flujo de negocio. */
export const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'CANCELLED'] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderItemInput {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  orderId: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
  items: OrderItem[];
  total: number;
}

export interface CreateOrderInput {
  orderId?: string;
  items: OrderItemInput[];
}

export interface UpdateOrderInput {
  expectedStatus: string;
  status?: string;
  items?: OrderItemInput[];
}

const ALLOWED_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: [],
  CANCELLED: [],
};

/** Type guard para validar estados recibidos desde HTTP o desde persistencia. */
export function isOrderStatus(value: unknown): value is OrderStatus {
  throw new Error('TODO(reto): isOrderStatus');
}

/** Redondea valores monetarios a dos decimales evitando residuos binarios. */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Valida los invariantes de los items y devuelve una copia normalizada.
 * Rechaza listas vacías, productos duplicados, cantidades no enteras o no positivas,
 * identificadores vacíos y precios inválidos.
 */
export function validateOrderItems(items: unknown): OrderItem[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new OrderValidationError('An order must contain at least one item.', ['items']);
  }

  const seenProducts = new Set<string>();

  return items.map((rawItem: unknown, index: number) => {
    if (typeof rawItem !== 'object' || rawItem === null) {
      throw new OrderValidationError('Each item must be an object.', [`items[${index}]`]);
    }

    const { productId, quantity, unitPrice } = rawItem as Record<string, unknown>;

    if (typeof productId !== 'string' || productId.trim().length === 0) {
      throw new OrderValidationError('productId must be a non-empty string.', [
        `items[${index}].productId`,
      ]);
    }

    const normalizedProductId = productId.trim();

    if (seenProducts.has(normalizedProductId)) {
      throw new OrderValidationError(
        `Product ${normalizedProductId} appears more than once in the order.`,
        [`items[${index}].productId`],
      );
    }

    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity <= 0) {
      throw new OrderValidationError('quantity must be a positive integer.', [
        `items[${index}].quantity`,
      ]);
    }

    if (typeof unitPrice !== 'number' || !Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new OrderValidationError('unitPrice must be a finite non-negative number.', [
        `items[${index}].unitPrice`,
      ]);
    }

    seenProducts.add(normalizedProductId);

    return {
      productId: normalizedProductId,
      quantity,
      unitPrice: roundMoney(unitPrice),
    };
  });
}

/** Verifica que una transición de estado esté permitida por el ciclo de vida. */
export function assertOrderStatusTransition(from: OrderStatus, to: OrderStatus): void {
  const allowed = ALLOWED_STATUS_TRANSITIONS[from];

  if (!allowed.includes(to)) {
    throw new InvalidOrderStatusTransitionError(from, to, allowed);
  }
}

/**
 * Aplica una actualización optimista sobre una orden ya existente.
 * El expectedStatus evita sobrescribir cambios concurrentes y las transiciones
 * inválidas se rechazan antes de llegar al adaptador de persistencia.
 */
export function applyOrderUpdate(
  order: Order,
  input: UpdateOrderInput,
  now: Date = new Date(),
): Order {
  throw new Error('TODO(reto): applyOrderUpdate');
}