// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  DynamoDB,
  DynamoDBClient,
  type DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import {
  loadEnv,
  type AwsCredentials,
  type DynamoDbConfig,
} from '../../config/env';

export type DynamoDbClientOverrides = Partial<DynamoDbConfig>;
export type DynamoDbSdkConfig = DynamoDBClientConfig;
export type DynamoDbLowLevelClient = DynamoDB;
export type DynamoDocumentClient = DynamoDBDocumentClient;
export type DynamoDbClient = DynamoDBDocumentClient;
export type DynamoDbSharedClient = DynamoDBDocumentClient;

export interface DynamoDbResolvedSettings {
  region: string;
  tableName: string;
  endpoint?: string;
  credentials?: AwsCredentials;
}

const DOCUMENT_CLIENT_TRANSLATE_CONFIG = {
  marshallOptions: {
    convertClassInstanceToMap: true,
    removeUndefinedValues: true,
  },
  unmarshallOptions: {
    wrapNumbers: false,
  },
};

function normalizeOptionalString(
  value: string | undefined,
): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

export function resolveDynamoDbSettings(
  overrides: DynamoDbClientOverrides = {},
): DynamoDbResolvedSettings {
  const environment = loadEnv().dynamodb;
  const region =
    normalizeOptionalString(overrides.region) ?? environment.region;
  const tableName =
    normalizeOptionalString(overrides.tableName) ?? environment.tableName;
  const endpoint =
    overrides.endpoint !== undefined
      ? normalizeOptionalString(overrides.endpoint)
      : environment.endpoint;
  const credentials = overrides.credentials ?? environment.credentials;

  return {
    region,
    tableName,
    ...(endpoint !== undefined ? { endpoint } : {}),
    ...(credentials !== undefined ? { credentials } : {}),
  };
}

export function toDynamoDbClientConfig(
  overrides: DynamoDbClientOverrides = {},
): DynamoDBClientConfig {
  const settings = resolveDynamoDbSettings(overrides);
  return {
    region: settings.region,
    ...(settings.endpoint !== undefined
      ? { endpoint: settings.endpoint }
      : {}),
    ...(settings.credentials !== undefined
      ? { credentials: settings.credentials }
      : {}),
  };
}

export const buildDynamoDbClientConfig = toDynamoDbClientConfig;

export function createLowLevelDynamoDbClient(
  overrides: DynamoDbClientOverrides = {},
): DynamoDB {
  return new DynamoDB(toDynamoDbClientConfig(overrides));
}

export const createDynamoDbLowLevelClient = createLowLevelDynamoDbClient;
export const createLowLevelDynamoDBClient = createLowLevelDynamoDbClient;

export function createDynamoDocumentClient(
  overrides: DynamoDbClientOverrides = {},
): DynamoDBDocumentClient {
  const baseClient = new DynamoDBClient(toDynamoDbClientConfig(overrides));
  return DynamoDBDocumentClient.from(
    baseClient,
    DOCUMENT_CLIENT_TRANSLATE_CONFIG,
  );
}

export const createDynamoDbDocumentClient = createDynamoDocumentClient;
export const createDynamoDBDocumentClient = createDynamoDocumentClient;

export function createDynamoDbClient(
  overrides: DynamoDbClientOverrides = {},
): DynamoDBDocumentClient {
  return createDynamoDocumentClient(overrides);
}

export const createDynamoDBClient = createDynamoDbClient;

export class DynamoDbAdapter {
  public readonly documentClient: DynamoDBDocumentClient;
  public readonly lowLevelClient: DynamoDB | undefined;
  private readonly ownsClients: boolean;
  private destroyed = false;

  constructor(
    documentClient: DynamoDBDocumentClient,
    lowLevelClient?: DynamoDB,
    ownsClients = true,
  ) {
    this.documentClient = documentClient;
    this.lowLevelClient = lowLevelClient;
    this.ownsClients = ownsClients;
  }

  public get client(): DynamoDBDocumentClient {
    return this.documentClient;
  }

  public send(command: unknown): Promise<unknown> {
    throw new Error('TODO(reto): send');
  }

  public getClient(): DynamoDBDocumentClient {
    return this.documentClient;
  }

  public getDocumentClient(): DynamoDBDocumentClient {
    return this.documentClient;
  }

  public getLowLevelClient(): DynamoDB | undefined {
    return this.lowLevelClient;
  }

  public destroy(): void {
    if (this.destroyed || !this.ownsClients) {
      return;
    }
    this.destroyed = true;
    this.documentClient.destroy();
    this.lowLevelClient?.destroy();
  }
}

export {
  DynamoDbAdapter as DynamoDbClientAdapter,
  DynamoDbAdapter as DynamoDBAdapter,
};

export function createDynamoDbAdapter(
  overrides: DynamoDbClientOverrides = {},
): DynamoDbAdapter {
  return new DynamoDbAdapter(
    createDynamoDocumentClient(overrides),
    createLowLevelDynamoDbClient(overrides),
  );
}

export const createDynamoDBAdapter = createDynamoDbAdapter;
export const createDynamoDbClientAdapter = createDynamoDbAdapter;

let sharedDocumentClient: DynamoDBDocumentClient | undefined;
let sharedLowLevelClient: DynamoDB | undefined;
let sharedAdapter: DynamoDbAdapter | undefined;

export function getSharedDynamoDbClient(
  overrides?: DynamoDbClientOverrides,
): DynamoDBDocumentClient {
  if (sharedDocumentClient === undefined) {
    sharedDocumentClient = createDynamoDocumentClient(overrides);
  }
  return sharedDocumentClient;
}

export const getDynamoDbClient = getSharedDynamoDbClient;
export const getDynamoDbDocumentClient = getSharedDynamoDbClient;
export const getDynamoDocumentClient = getSharedDynamoDbClient;
export const getDynamoDBClient = getSharedDynamoDbClient;
export const getSharedDynamoDBClient = getSharedDynamoDbClient;

export function getSharedLowLevelDynamoDbClient(
  overrides?: DynamoDbClientOverrides,
): DynamoDB {
  if (sharedLowLevelClient === undefined) {
    sharedLowLevelClient = createLowLevelDynamoDbClient(overrides);
  }
  return sharedLowLevelClient;
}

export const getLowLevelDynamoDbClient = getSharedLowLevelDynamoDbClient;
export const getLowLevelDynamoDBClient = getSharedLowLevelDynamoDbClient;

export function getSharedDynamoDbAdapter(
  overrides?: DynamoDbClientOverrides,
): DynamoDbAdapter {
  if (sharedAdapter === undefined) {
    sharedAdapter = new DynamoDbAdapter(
      getSharedDynamoDbClient(overrides),
      getSharedLowLevelDynamoDbClient(overrides),
    );
  }
  return sharedAdapter;
}

export const getDynamoDbAdapter = getSharedDynamoDbAdapter;
export const getDynamoDBAdapter = getSharedDynamoDbAdapter;

export function resetDynamoDbClients(): void {
  sharedAdapter?.destroy();
  sharedDocumentClient?.destroy();
  sharedLowLevelClient?.destroy();
  sharedAdapter = undefined;
  sharedDocumentClient = undefined;
  sharedLowLevelClient = undefined;
}

// Los clientes se crean de forma perezosa: no hay conexión ni await durante el arranque.
export const dynamoDbClient = getSharedDynamoDbClient();
export const dynamoDbDocumentClient = dynamoDbClient;
export const dynamoDBClient = dynamoDbClient;
export const documentClient = dynamoDbClient;
export const dynamoDb = getSharedLowLevelDynamoDbClient();
export const lowLevelDynamoDbClient = dynamoDb;
export const dynamoDbAdapter = getSharedDynamoDbAdapter();

// Alias exportado con el nombre pedido por los consumidores del módulo.
export const DynamoDB_CLIENT = dynamoDb;
export { DynamoDB };

export default dynamoDbClient;