// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { Order, OrderItem, OrderItemInput, UpdateOrderInput } from '../../domain/Order';
import type { PersistenceError } from '../../domain/OrderErrors';
import type { DynamoDbClient } from './dynamoDbClient';
import type { OrderMapper, OrderRecord } from './orderMapper';

// El puerto solo exige la operación send para poder inyectar un doble en pruebas.
type DynamoSender = {
  send(command: unknown): Promise<unknown>;
};

type OrderRecordLike = Record<string, unknown>;

// Se aceptan variantes del mapper para no acoplar el adaptador a un nombre de método.
type OrderMapperLike = {
  toDomain?: (record: OrderRecord) => Order | undefined;
  toOrder?: (record: OrderRecord) => Order | undefined;
  fromRecord?: (record: OrderRecord) => Order | undefined;
  mapToOrder?: (record: OrderRecord) => Order | undefined;
  toEntity?: (record: OrderRecord) => Order | undefined;
};

export interface DynamoOrderStoreOptions {
  dynamoClient: DynamoDbClient | DynamoSender;
  tableName: string;
  orderMapper?: OrderMapper | OrderMapperLike;
}

export class DynamoOrderStore {
  private readonly dynamoClient: DynamoDbClient | DynamoSender;
  private readonly tableName: string;
  private readonly orderMapper?: OrderMapperLike;

  constructor({ dynamoClient, tableName, orderMapper }: DynamoOrderStoreOptions) {
    if (!dynamoClient || typeof (dynamoClient as DynamoSender).send !== 'function') {
      throw new Error('DynamoOrderStore requiere un cliente DynamoDB con operación send.');
    }
    if (typeof tableName !== 'string' || tableName.trim().length === 0) {
      throw new Error('DynamoOrderStore requiere el nombre de la tabla.');
    }
    this.dynamoClient = dynamoClient;
    this.tableName = tableName;
    this.orderMapper = orderMapper as OrderMapperLike | undefined;
  }

  async get(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): get');
  }

  async update(orderId: string, patch: UpdateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): update');
  }

  private async send(command: unknown): Promise<unknown> {
    throw new Error('TODO(reto): send');
  }

  // Mapea el Item nativo del DocumentClient al modelo de dominio.
  private toOrder(value: unknown): Order {
    throw new Error('TODO(reto): toOrder');
  }

  private mapWithConfiguredMapper(record: OrderRecordLike): Order | undefined {
    const mapper = this.orderMapper;
    if (!mapper) {
      return undefined;
    }
    const candidate =
      mapper.toDomain ?? mapper.toOrder ?? mapper.fromRecord ?? mapper.mapToOrder ?? mapper.toEntity;
    if (typeof candidate !== 'function') {
      return undefined;
    }
    try {
      const result = candidate.call(mapper, record as unknown as OrderRecord);
      return this.isOrder(result) ? result : undefined;
    } catch {
      return undefined;
    }
  }

  private isOrder(value: unknown): value is Order {
    throw new Error('TODO(reto): isOrder');
  }

  private toOrderItem(value: unknown): OrderItem {
    throw new Error('TODO(reto): toOrderItem');
  }

  private normalizeItems(items: OrderItemInput[]): OrderItem[] {
    throw new Error('TODO(reto): normalizeItems');
  }

  private calculateTotal(items: OrderItem[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private readString(value: unknown): string | undefined {
    throw new Error('TODO(reto): readString');
  }

  private readNumber(value: unknown): number {
    throw new Error('TODO(reto): readNumber');
  }

  private isConditionalCheckFailure(error: unknown): boolean {
    throw new Error('TODO(reto): isConditionalCheckFailure');
  }

  private toPersistenceError(action: string, orderId: string, error: unknown): PersistenceError {
    throw new Error('TODO(reto): toPersistenceError');
  }

  private toErrorCause(error: unknown): Error {
    throw new Error('TODO(reto): toErrorCause');
  }
}