import { z, type ZodError } from 'zod';
import { OrderValidationError } from '../../domain/OrderErrors';

export const HTTP_ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'CANCELLED'] as const;

const orderStatusSchema = z.enum(HTTP_ORDER_STATUSES);

const orderItemInputSchema = z
  .object({
    productId: z.string().trim().min(1, 'productId is required.'),
    quantity: z.number().int('quantity must be an integer.').positive('quantity must be greater than zero.'),
    unitPrice: z
      .number()
      .refine((value) => Number.isFinite(value), 'unitPrice must be a finite number.')
      .nonnegative('unitPrice cannot be negative.'),
  })
  .strict();

export const createOrderRequestSchema = z
  .object({
    orderId: z.string().trim().min(1, 'orderId cannot be empty.').optional(),
    items: z.array(orderItemInputSchema).min(1, 'items must contain at least one item.'),
  })
  .strict();

export const updateOrderRequestSchema = z
  .object({
    expectedStatus: orderStatusSchema,
    status: orderStatusSchema.optional(),
    items: z.array(orderItemInputSchema).min(1, 'items must contain at least one item.').optional(),
  })
  .strict();

export const orderIdParamsSchema = z
  .object({
    orderId: z.string().trim().min(1, 'orderId is required.'),
  })
  .strict();

export type CreateOrderRequest = z.infer<typeof createOrderRequestSchema>;
export type UpdateOrderRequest = z.infer<typeof updateOrderRequestSchema>;
export type OrderIdParams = z.infer<typeof orderIdParamsSchema>;
export type CreateOrderBody = CreateOrderRequest;
export type UpdateOrderBody = UpdateOrderRequest;

export const createOrderSchema = createOrderRequestSchema;
export const createOrderBodySchema = createOrderRequestSchema;
export const updateOrderSchema = updateOrderRequestSchema;
export const updateOrderBodySchema = updateOrderRequestSchema;
export const orderIdParamSchema = orderIdParamsSchema;

function toValidationError(message: string, error: ZodError): OrderValidationError {
  const details = error.issues.map((issue) => {
    const path = issue.path.map((segment) => String(segment)).join('.');
    return path.length > 0 ? `${path}: ${issue.message}` : issue.message;
  });

  return new OrderValidationError(message, details);
}

export function validateCreateOrderBody(payload: unknown): CreateOrderRequest {
  const result = createOrderRequestSchema.safeParse(payload);

  if (!result.success) {
    throw toValidationError('The create order request is invalid.', result.error);
  }

  return result.data;
}

export function validateUpdateOrderBody(payload: unknown): UpdateOrderRequest {
  const result = updateOrderRequestSchema.safeParse(payload);

  if (!result.success) {
    throw toValidationError('The update order request is invalid.', result.error);
  }

  return result.data;
}

export function validateOrderIdParams(payload: unknown): OrderIdParams {
  const result = orderIdParamsSchema.safeParse(payload);

  if (!result.success) {
    throw toValidationError('The order identifier is invalid.', result.error);
  }

  return result.data;
}

export const parseCreateOrderRequest = validateCreateOrderBody;
export const parseUpdateOrderRequest = validateUpdateOrderBody;
export const parseOrderIdParams = validateOrderIdParams;