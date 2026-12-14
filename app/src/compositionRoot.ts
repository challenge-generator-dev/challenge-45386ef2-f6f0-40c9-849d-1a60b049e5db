import { CreateOrder } from './application/CreateOrder';
import { DeleteOrder } from './application/DeleteOrder';
import { GetOrder } from './application/GetOrder';
import { UpdateOrder } from './application/UpdateOrder';
import { loadEnvConfig, type EnvConfig } from './config/env';
import type { OrderRepository } from './domain/OrderPorts';
import {
  createDynamoDbClient,
  type DynamoDbClient,
} from './infrastructure/dynamodb/dynamoDbClient';
import { DynamoOrderRepository } from './infrastructure/dynamodb/DynamoOrderRepository';
import { OrderController } from './infrastructure/http/OrderController';

export interface OrderUseCases {
  readonly createOrder: CreateOrder;
  readonly getOrder: GetOrder;
  readonly updateOrder: UpdateOrder;
  readonly deleteOrder: DeleteOrder;
}

export interface CompositionRoot {
  readonly config: EnvConfig;
  readonly dynamoDbClient: DynamoDbClient;
  readonly orderRepository: OrderRepository;
  readonly useCases: OrderUseCases;
  readonly createOrder: CreateOrder;
  readonly getOrder: GetOrder;
  readonly updateOrder: UpdateOrder;
  readonly deleteOrder: DeleteOrder;
  readonly orderController: OrderController;
}

export interface CompositionRootOverrides {
  readonly dynamoDbClient?: DynamoDbClient;
  readonly orderRepository?: OrderRepository;
}

export type AppCompositionRoot = CompositionRoot;
export type ApplicationDependencies = CompositionRoot;

// Contenedor de aplicación: alias del composition root con el nombre pedido por server.ts.
export type AppContainer = CompositionRoot;

// Ensambla las dependencias en la raíz. No abre conexiones: el cliente de DynamoDB es perezoso.
export function createCompositionRoot(
  config: EnvConfig = loadEnvConfig(),
  overrides: CompositionRootOverrides = {},
): CompositionRoot {
  const dynamoDbClient =
    overrides.dynamoDbClient ?? createDynamoDbClient(config.dynamodb);

  const orderRepository: OrderRepository =
    overrides.orderRepository ??
    new DynamoOrderRepository({
      dynamoClient: dynamoDbClient,
      tableName: config.dynamodb.tableName,
    });

  const createOrder = new CreateOrder(orderRepository);
  const getOrder = new GetOrder(orderRepository);
  const updateOrder = new UpdateOrder(orderRepository);
  const deleteOrder = new DeleteOrder(orderRepository);

  const useCases: OrderUseCases = {
    createOrder,
    getOrder,
    updateOrder,
    deleteOrder,
  };

  const orderController = new OrderController({
    createOrder,
    getOrder,
    updateOrder,
    deleteOrder,
  });

  return {
    config,
    dynamoDbClient,
    orderRepository,
    useCases,
    createOrder,
    getOrder,
    updateOrder,
    deleteOrder,
    orderController,
  };
}

export const buildCompositionRoot = createCompositionRoot;
export const composeApplication = createCompositionRoot;

export default createCompositionRoot;