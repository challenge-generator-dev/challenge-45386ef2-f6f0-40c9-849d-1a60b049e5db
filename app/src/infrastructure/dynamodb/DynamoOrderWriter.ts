// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { PutCommand } from '@aws-sdk/lib-dynamodb';

import type { Order, OrderStatus } from '../../domain/Order';
import type { OrderWriter } from '../../domain/OrderPorts';
import type { DynamoDbClient } from './dynamoDbClient';
import type { OrderRecord } from './orderMapper';

type DynamoSender = {
  send(command: unknown): Promise<unknown>;
};

export interface DynamoOrderWriterOptions {
  dynamoClient: DynamoDbClient | DynamoSender;
  tableName: string;
  orderMapper?: unknown;
}

// Escritor de órdenes sobre DynamoDB: crea (con condición de no existencia)
// y actualiza (con control optimista por expectedStatus).
export class DynamoOrderWriter implements OrderWriter {
  private readonly dynamoClient: DynamoDbClient | DynamoSender;
  private readonly tableName: string;
  private readonly orderMapper?: unknown;

  constructor({
    dynamoClient,
    tableName,
    orderMapper,
  }: DynamoOrderWriterOptions) {
    this.dynamoClient = dynamoClient;
    this.tableName = tableName;
    this.orderMapper = orderMapper;
  }

  async put(order: Order): Promise<void> {
    throw new Error('TODO(reto): put');
  }

  async save(order: Order): Promise<void> {
    throw new Error('TODO(reto): save');
  }

  async update(order: Order, expectedStatus: OrderStatus): Promise<void> {
    throw new Error('TODO(reto): update');
  }

  private async send(command: PutCommand): Promise<void> {
    throw new Error('TODO(reto): send');
  }

  private mapWriteError(error: unknown, orderId: string): Error {
    throw new Error('TODO(reto): mapWriteError');
  }

  private isConditionalCheckFailure(error: unknown): boolean {
    throw new Error('TODO(reto): isConditionalCheckFailure');
  }

  private toErrorCause(error: unknown): Error {
    throw new Error('TODO(reto): toErrorCause');
  }

  private toItem(order: Order): Record<string, unknown> {
    throw new Error('TODO(reto): toItem');
  }

  private mapWithConfiguredMapper(order: Order): OrderRecord | undefined {
    throw new Error('TODO(reto): mapWithConfiguredMapper');
  }

  private resolveOrderMapper(): unknown {
    throw new Error('TODO(reto): resolveOrderMapper');
  }

  private toOrderRecord(order: Order): OrderRecord {
    throw new Error('TODO(reto): toOrderRecord');
  }
}

export default DynamoOrderWriter;