// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { Request, Response } from 'express';
import { CreateOrder } from '../../application/CreateOrder';
import { DeleteOrder } from '../../application/DeleteOrder';
import { GetOrder } from '../../application/GetOrder';
import { UpdateOrder } from '../../application/UpdateOrder';
import type { Order } from '../../domain/Order';
import { OrderError, OrderValidationError } from '../../domain/OrderErrors';
import {
  validateCreateOrderBody,
  validateOrderIdParams,
  validateUpdateOrderBody,
} from './orderRequestSchemas';

type CreateOrderExecutor = Pick<CreateOrder, 'execute'>;
type GetOrderExecutor = Pick<GetOrder, 'execute'>;
type UpdateOrderExecutor = Pick<UpdateOrder, 'execute'>;
type DeleteOrderExecutor = Pick<DeleteOrder, 'execute'>;

export interface OrderControllerDependencies {
  readonly createOrder: CreateOrderExecutor;
  readonly getOrder: GetOrderExecutor;
  readonly updateOrder: UpdateOrderExecutor;
  readonly deleteOrder: DeleteOrderExecutor;
}

interface OrderEnvelope {
  data: Order;
}

function toEnvelope(order: Order): OrderEnvelope {
  return { data: order };
}

function isDependencyBag(value: unknown): value is OrderControllerDependencies {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    'createOrder' in candidate &&
    'getOrder' in candidate &&
    'updateOrder' in candidate &&
    'deleteOrder' in candidate
  );
}

/**
 * Adaptador HTTP de órdenes. Solo traduce request/response: valida la forma
 * con Zod y delega en los casos de uso. No contiene reglas de negocio.
 */
export class OrderController {
  private readonly createOrderUseCase: CreateOrderExecutor;
  private readonly getOrderUseCase: GetOrderExecutor;
  private readonly updateOrderUseCase: UpdateOrderExecutor;
  private readonly deleteOrderUseCase: DeleteOrderExecutor;

  constructor(dependencies: OrderControllerDependencies);
  constructor(
    createOrder: CreateOrderExecutor,
    getOrder: GetOrderExecutor,
    updateOrder: UpdateOrderExecutor,
    deleteOrder: DeleteOrderExecutor,
  );
  constructor(
    dependenciesOrWriter: OrderControllerDependencies | CreateOrderExecutor,
    getOrder?: GetOrderExecutor,
    updateOrder?: UpdateOrderExecutor,
    deleteOrder?: DeleteOrderExecutor,
  ) {
    if (isDependencyBag(dependenciesOrWriter)) {
      this.createOrderUseCase = dependenciesOrWriter.createOrder;
      this.getOrderUseCase = dependenciesOrWriter.getOrder;
      this.updateOrderUseCase = dependenciesOrWriter.updateOrder;
      this.deleteOrderUseCase = dependenciesOrWriter.deleteOrder;
      return;
    }

    if (!getOrder || !updateOrder || !deleteOrder) {
      throw new TypeError('OrderController requires all order use cases.');
    }

    this.createOrderUseCase = dependenciesOrWriter;
    this.getOrderUseCase = getOrder;
    this.updateOrderUseCase = updateOrder;
    this.deleteOrderUseCase = deleteOrder;
  }

  public readonly createOrder = async (req: Request, res: Response): Promise<void> => {
    throw new Error('TODO(reto): createOrder');
  };

  public readonly getOrder = async (req: Request, res: Response): Promise<void> => {
    throw new Error('TODO(reto): getOrder');
  };

  public readonly updateOrder = async (req: Request, res: Response): Promise<void> => {
    throw new Error('TODO(reto): updateOrder');
  };

  public readonly deleteOrder = async (req: Request, res: Response): Promise<void> => {
    throw new Error('TODO(reto): deleteOrder');
  };

  private sendError(res: Response, error: unknown): void {
    if (error instanceof OrderValidationError) {
      res.status(error.httpStatus).json(error.toErrorResponse());
      return;
    }

    if (error instanceof OrderError) {
      res.status(error.httpStatus).json(error.toErrorResponse());
      return;
    }

    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred.',
      },
    });
  }
}