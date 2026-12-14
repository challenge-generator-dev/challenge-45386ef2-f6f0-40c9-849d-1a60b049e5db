// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { Order, OrderStatus, UpdateOrderInput } from '../../domain/Order';
import type {
  OrderDeleter,
  OrderReader,
  OrderRepository,
  OrderWriter,
} from '../../domain/OrderPorts';
import type { DynamoDbClient } from './dynamoDbClient';
import { DynamoOrderDeleter } from './DynamoOrderDeleter';
import { DynamoOrderStore } from './DynamoOrderStore';
import { DynamoOrderWriter } from './DynamoOrderWriter';

type DynamoSender = {
  send(command: unknown): Promise<unknown>;
};

export type DynamoOrderRepositoryClient = DynamoDbClient | DynamoSender;

export interface DynamoOrderRepositoryOptions {
  dynamoClient?: DynamoOrderRepositoryClient;
  documentClient?: DynamoOrderRepositoryClient;
  client?: DynamoOrderRepositoryClient;
  tableName?: string;
  ordersTableName?: string;
  orderMapper?: unknown;
  [key: string]: unknown;
}

type ReaderWithGet = {
  get(orderId: string): Promise<Order | null>;
};

type ReaderPort = OrderReader | ReaderWithGet;

type DeleterPort = {
  delete(orderId: string): Promise<unknown>;
};

type PatchUpdater = {
  update(orderId: string, patch: UpdateOrderInput): Promise<Order>;
};

export interface DynamoOrderRepositoryAdapters {
  orderWriter?: OrderWriter;
  writer?: OrderWriter;
  orderReader?: ReaderPort;
  reader?: ReaderPort;
  orderStore?: ReaderPort;
  store?: ReaderPort;
  orderDeleter?: DeleterPort;
  deleter?: DeleterPort;
  orderUpdater?: PatchUpdater;
  updater?: PatchUpdater;
  [key: string]: unknown;
}

interface ResolvedDependencies {
  orderWriter: OrderWriter;
  orderReader: ReaderPort;
  orderDeleter: DeleterPort;
  orderUpdater?: PatchUpdater;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isDynamoClient(value: unknown): value is DynamoOrderRepositoryClient {
  return isRecord(value) && typeof value.send === 'function';
}

function isOrderWriter(value: unknown): value is OrderWriter {
  return (
    isRecord(value) &&
    typeof value.save === 'function' &&
    typeof value.update === 'function'
  );
}

function isReader(value: unknown): value is ReaderPort {
  return (
    isRecord(value) &&
    (typeof value.findById === 'function' || typeof value.get === 'function')
  );
}

function isDeleter(value: unknown): value is DeleterPort {
  return isRecord(value) && typeof value.delete === 'function';
}

function isPatchUpdater(value: unknown): value is PatchUpdater {
  return isRecord(value) && typeof value.update === 'function';
}

function isRepositoryOptions(value: unknown): value is DynamoOrderRepositoryOptions {
  if (!isRecord(value)) {
    return false;
  }

  const hasClient =
    isDynamoClient(value.dynamoClient) ||
    isDynamoClient(value.documentClient) ||
    isDynamoClient(value.client);
  const hasTableName =
    typeof value.tableName === 'string' ||
    typeof value.ordersTableName === 'string';

  return hasClient && hasTableName;
}

function isAdapterCollection(value: unknown): value is DynamoOrderRepositoryAdapters {
  if (!isRecord(value)) {
    return false;
  }

  return [
    'orderWriter',
    'writer',
    'orderReader',
    'reader',
    'orderStore',
    'store',
    'orderDeleter',
    'deleter',
  ].some((key) => key in value);
}

function resolveFromOptions(
  options: DynamoOrderRepositoryOptions,
): ResolvedDependencies {
  const dynamoClient =
    options.dynamoClient ?? options.documentClient ?? options.client;
  const tableName = options.tableName ?? options.ordersTableName;

  if (!isDynamoClient(dynamoClient) || typeof tableName !== 'string') {
    throw new Error('DynamoDB client and table name are required');
  }

  const writer = new DynamoOrderWriter({
    dynamoClient,
    tableName,
    orderMapper: options.orderMapper,
  });

  type StoreOptions = ConstructorParameters<typeof DynamoOrderStore>[0];
  type DeleterOptions = ConstructorParameters<typeof DynamoOrderDeleter>[0];

  const storeOptions = {
    dynamoClient,
    tableName,
    ...(options.orderMapper === undefined
      ? {}
      : { orderMapper: options.orderMapper }),
  } as StoreOptions;

  const store = new DynamoOrderStore(storeOptions);
  const deleter = new DynamoOrderDeleter({
    dynamoClient,
    tableName,
  } as DeleterOptions);

  return {
    orderWriter: writer,
    orderReader: store,
    orderDeleter: deleter,
    orderUpdater: store,
  };
}

function resolveFromAdapters(
  adapters: DynamoOrderRepositoryAdapters,
): ResolvedDependencies {
  const writer = adapters.orderWriter ?? adapters.writer;
  const reader =
    adapters.orderReader ??
    adapters.reader ??
    adapters.orderStore ??
    adapters.store;
  const deleter = adapters.orderDeleter ?? adapters.deleter;
  const updaterCandidate =
    adapters.orderUpdater ??
    adapters.updater ??
    adapters.orderStore ??
    adapters.store;

  if (!isOrderWriter(writer) || !isReader(reader) || !isDeleter(deleter)) {
    throw new Error(
      'Order writer, reader and deleter adapters are required',
    );
  }

  return {
    orderWriter: writer,
    orderReader: reader,
    orderDeleter: deleter,
    orderUpdater: isPatchUpdater(updaterCandidate)
      ? updaterCandidate
      : undefined,
  };
}

function resolveDependencies(args: unknown[]): ResolvedDependencies {
  if (args.length === 1 && isRepositoryOptions(args[0])) {
    return resolveFromOptions(args[0]);
  }

  if (args.length === 1 && isAdapterCollection(args[0])) {
    return resolveFromAdapters(args[0]);
  }

  if (
    args.length >= 2 &&
    isDynamoClient(args[0]) &&
    typeof args[1] === 'string'
  ) {
    return resolveFromOptions({
      dynamoClient: args[0],
      tableName: args[1],
      orderMapper: args[2],
    });
  }

  if (args.length >= 3) {
    return resolveFromAdapters({
      orderWriter: args[0] as OrderWriter,
      orderReader: args[1] as ReaderPort,
      orderDeleter: args[2] as DeleterPort,
      orderUpdater: isPatchUpdater(args[1]) ? args[1] : undefined,
    });
  }

  throw new Error('Invalid DynamoDB order repository dependencies');
}

// Repositorio de órdenes: fachada que compone el escritor, el lector y el borrador
// de DynamoDB detrás del puerto OrderRepository del dominio.
export class DynamoOrderRepository implements OrderRepository {
  private readonly orderWriter: OrderWriter;
  private readonly orderReader: ReaderPort;
  private readonly orderDeleter: DeleterPort;
  private readonly orderUpdater: PatchUpdater | undefined;

  constructor(options: DynamoOrderRepositoryOptions);
  constructor(adapters: DynamoOrderRepositoryAdapters);
  constructor(
    dynamoClient: DynamoOrderRepositoryClient,
    tableName: string,
    orderMapper?: unknown,
  );
  constructor(
    orderWriter: OrderWriter,
    orderReader: ReaderPort,
    orderDeleter: OrderDeleter | DeleterPort,
  );
  constructor(...dependencies: unknown[]) {
    const resolved = resolveDependencies(dependencies);

    this.orderWriter = resolved.orderWriter;
    this.orderReader = resolved.orderReader;
    this.orderDeleter = resolved.orderDeleter;
    this.orderUpdater = resolved.orderUpdater;
  }

  async save(order: Order): Promise<void> {
    await this.orderWriter.save(order);
  }

  async update(order: Order, expectedStatus: OrderStatus): Promise<void> {
    throw new Error('TODO(reto): update');
  }

  async findById(orderId: string): Promise<Order | null> {
    if ('findById' in this.orderReader) {
      return this.orderReader.findById(orderId);
    }

    return this.orderReader.get(orderId);
  }

  async get(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): get');
  }

  async delete(orderId: string): Promise<void> {
    await this.orderDeleter.delete(orderId);
  }

  async updateOrder(orderId: string, patch: UpdateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): updateOrder');
  }
}

export default DynamoOrderRepository;