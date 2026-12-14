import {
  NextFunction,
  Request,
  RequestHandler,
  Response,
  Router,
} from 'express';
import type { OrderController } from './OrderController';

type ControllerAction = (
  request: Request,
  response: Response,
  next: NextFunction,
) => unknown;

type ControllerMethodContainer = Record<string, unknown>;

const ACTION_NAMES = {
  createOrder: ['createOrder', 'create', 'store', 'handleCreateOrder'],
  getOrder: [
    'getOrder',
    'getOrderById',
    'getById',
    'findById',
    'get',
    'show',
    'handleGetOrder',
  ],
  updateOrder: [
    'updateOrder',
    'update',
    'replace',
    'handleUpdateOrder',
  ],
  deleteOrder: [
    'deleteOrder',
    'delete',
    'remove',
    'destroy',
    'handleDeleteOrder',
  ],
} as const;

function resolveControllerAction(
  controller: OrderController,
  candidateNames: readonly string[],
): ControllerAction | undefined {
  const methods = controller as unknown as ControllerMethodContainer;

  for (const methodName of candidateNames) {
    const candidate = methods[methodName];

    if (typeof candidate === 'function') {
      return (candidate as ControllerAction).bind(controller);
    }
  }

  return undefined;
}

function toRequestHandler(
  controller: OrderController,
  candidateNames: readonly string[],
): RequestHandler {
  let cachedAction: ControllerAction | undefined;

  return (request: Request, response: Response, next: NextFunction): void => {
    if (!cachedAction) {
      cachedAction = resolveControllerAction(controller, candidateNames);
    }

    if (!cachedAction) {
      next(
        new Error(
          `OrderController does not expose any of these actions: ${candidateNames.join(', ')}`,
        ),
      );
      return;
    }

    try {
      // Los controladores pueden ser síncronos o asíncronos; Express 4 no
      // captura automáticamente los rechazos de promesas.
      Promise.resolve(cachedAction(request, response, next)).catch(next);
    } catch (error) {
      next(error);
    }
  };
}

function preserveHealthRoute(handler: RequestHandler): RequestHandler {
  return (request: Request, response: Response, next: NextFunction): void => {
    if (request.params.orderId === 'health') {
      next();
      return;
    }

    handler(request, response, next);
  };
}

export function createOrderRouter(orderController: OrderController): Router {
  if (!orderController) {
    throw new TypeError('An OrderController instance is required to register order routes.');
  }

  const router = Router();

  const createOrderHandler = toRequestHandler(
    orderController,
    ACTION_NAMES.createOrder,
  );
  const getOrderHandler = toRequestHandler(
    orderController,
    ACTION_NAMES.getOrder,
  );
  const updateOrderHandler = toRequestHandler(
    orderController,
    ACTION_NAMES.updateOrder,
  );
  const deleteOrderHandler = toRequestHandler(
    orderController,
    ACTION_NAMES.deleteOrder,
  );

  const collectionPaths = ['/orders', '/'];
  const itemPaths = ['/orders/:orderId', '/:orderId'];

  router.post(collectionPaths, createOrderHandler);

  router.get('/orders/:orderId', getOrderHandler);
  router.get('/:orderId', preserveHealthRoute(getOrderHandler));

  router.put(itemPaths, updateOrderHandler);
  router.delete(itemPaths, deleteOrderHandler);

  return router;
}

export const orderRoutes = createOrderRouter;
export const createOrderRoutes = createOrderRouter;
export const registerOrderRoutes = createOrderRouter;

export default createOrderRouter;