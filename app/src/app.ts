import express, {
  type Express,
  type Request,
  type Response,
} from 'express';
import {
  createCompositionRoot,
  type CompositionRoot,
} from './compositionRoot';
import { OrderController } from './infrastructure/http/OrderController';
import { orderErrorHandler } from './infrastructure/http/orderErrorHandler';
import { createOrderRoutes } from './infrastructure/http/orderRoutes';

const SERVICE_NAME = 'orders-api';

export interface AppDependencies {
  readonly orderController: OrderController;
}

export type AppFactoryDependencies = AppDependencies | OrderController;
export type Application = Express;

function isAppDependencies(
  dependencies: AppFactoryDependencies,
): dependencies is AppDependencies {
  return (
    typeof dependencies === 'object' &&
    dependencies !== null &&
    'orderController' in dependencies
  );
}

function resolveOrderController(
  dependencies?: AppFactoryDependencies,
): OrderController {
  if (dependencies === undefined) {
    return createCompositionRoot().orderController;
  }

  if (isAppDependencies(dependencies)) {
    return dependencies.orderController;
  }

  return dependencies;
}

function healthHandler(_request: Request, response: Response): void {
  response.status(200).json({
    status: 'ok',
    service: SERVICE_NAME,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  });
}

function notFoundHandler(request: Request, response: Response): void {
  response.status(404).json({
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: 'The requested route does not exist.',
      details: [`${request.method} ${request.originalUrl}`],
    },
  });
}

export function createApp(
  dependencies?: AppFactoryDependencies | CompositionRoot,
): Express {
  const orderController = resolveOrderController(
    dependencies as AppFactoryDependencies | undefined,
  );
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', false);

  app.use((request, response, next) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'no-referrer');

    if (request.path.startsWith('/orders')) {
      response.setHeader('Cache-Control', 'no-store');
    }

    next();
  });

  // El health check se registra antes del router y no consulta DynamoDB.
  app.get('/health', healthHandler);
  app.get('/healthz', healthHandler);

  app.use(express.json({ limit: '1mb', strict: true }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));

  app.use(createOrderRoutes(orderController));
  app.use(notFoundHandler);
  app.use(orderErrorHandler);

  return app;
}

export const buildApp = createApp;

export default createApp;