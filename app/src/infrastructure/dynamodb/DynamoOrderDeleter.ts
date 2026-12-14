// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { OrderDeleter } from '../../domain/OrderPorts';
import {
  OrderNotFoundError,
  OrderValidationError,
  PersistenceError,
} from '../../domain/OrderErrors';
import { dynamoDb as DynamoDB } from './dynamoDbClient';

type DynamoSender = {
  send(command: unknown): Promise<unknown>;
};

export interface DynamoOrderDeleterOptions {
  dynamoClient: DynamoDB | DynamoSender;
  tableName: string;
  orderMapper?: unknown;
}

export class DynamoOrderDeleter implements OrderDeleter {
  private readonly dynamoClient: DynamoDB | DynamoSender;
  private readonly tableName: string;

  constructor(options: DynamoOrderDeleterOptions);
  constructor(dynamoClient: DynamoDB | DynamoSender, tableName: string);
  constructor(
    optionsOrClient: DynamoOrderDeleterOptions | DynamoDB | DynamoSender,
    tableName?: string,
  ) {
    if (this.isDeleterOptions(optionsOrClient)) {
      this.dynamoClient = optionsOrClient.dynamoClient;
      this.tableName = optionsOrClient.tableName;
    } else {
      this.dynamoClient = optionsOrClient;
      this.tableName = tableName ?? '';
    }

    if (typeof this.tableName !== 'string' || this.tableName.trim().length === 0) {
      throw new Error('DynamoOrderDeleter requires a DynamoDB table name.');
    }

    this.tableName = this.tableName.trim();
  }

  async delete(orderId: string): Promise<void> {
    const normalizedOrderId = this.normalizeOrderId(orderId);

    try {
      await this.dynamoClient.send(
        new DeleteCommand({
          TableName: this.tableName,
          Key: { orderId: normalizedOrderId },
          ConditionExpression: 'attribute_exists(orderId)',
        }),
      );
    } catch (error) {
      throw this.mapDeleteError(error, normalizedOrderId);
    }
  }

  private normalizeOrderId(orderId: string): string {
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new OrderValidationError('The orderId is required to delete an order.');
    }

    return orderId.trim();
  }

  private mapDeleteError(error: unknown, orderId: string): Error {
    if (this.isConditionalCheckFailure(error)) {
      return new OrderNotFoundError(orderId);
    }

    return new PersistenceError(
      `Failed to delete order '${orderId}' from DynamoDB.`,
      { cause: this.toErrorCause(error) },
    );
  }

  private isConditionalCheckFailure(error: unknown): boolean {
    throw new Error('TODO(reto): isConditionalCheckFailure');
  }

  private toErrorCause(error: unknown): Error {
    throw new Error('TODO(reto): toErrorCause');
  }

  private isDeleterOptions(
    value: DynamoOrderDeleterOptions | DynamoDB | DynamoSender,
  ): value is DynamoOrderDeleterOptions {
    return typeof value === 'object' && value !== null && 'dynamoClient' in value;
  }
}