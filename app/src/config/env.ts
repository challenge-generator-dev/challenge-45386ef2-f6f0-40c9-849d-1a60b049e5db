import * as dotenv from 'dotenv';

dotenv.config();

export type NodeEnvironment = 'development' | 'test' | 'production';

export interface AwsCredentials {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken?: string;
}

export interface DynamoDbConfig {
  region: string;
  tableName: string;
  endpoint?: string;
  credentials?: AwsCredentials;
}

export interface HttpConfig {
  host: string;
  port: number;
}

export interface AwsConfig {
  region: string;
  credentials?: AwsCredentials;
}

export interface EnvConfig {
  nodeEnv: NodeEnvironment;
  environment: NodeEnvironment;
  isProduction: boolean;
  isTest: boolean;
  port: number;
  host: string;
  http: HttpConfig;
  region: string;
  tableName: string;
  endpoint?: string;
  awsRegion: string;
  dynamoDbTableName: string;
  dynamoDbEndpoint?: string;
  dynamodb: DynamoDbConfig;
  dynamoDb: DynamoDbConfig;
  dynamoDB: DynamoDbConfig;
  aws: AwsConfig;
  PORT: number;
  AWS_REGION: string;
  DYNAMODB_TABLE: string;
  DYNAMODB_TABLE_NAME: string;
  DYNAMODB_ENDPOINT?: string;
}

export type AppConfig = EnvConfig;
export type EnvironmentConfig = EnvConfig;
export type DynamoDBConfig = DynamoDbConfig;
export type DynamoDbEnvironment = DynamoDbConfig;
export type AwsEnvironment = AwsConfig;

export const DEFAULT_HTTP_HOST = '0.0.0.0';
export const DEFAULT_HTTP_PORT = 3000;
export const DEFAULT_AWS_REGION = 'us-east-1';
export const DEFAULT_DYNAMODB_TABLE = 'orders';
export const DEFAULT_DYNAMODB_ENDPOINT = 'http://localhost:8000';

const REGION_KEYS = ['AWS_REGION', 'AWS_DEFAULT_REGION'] as const;
const TABLE_KEYS = [
  'DYNAMODB_TABLE_NAME',
  'DYNAMODB_TABLE',
  'ORDERS_TABLE_NAME',
  'TABLE_NAME',
] as const;
const ENDPOINT_KEYS = [
  'DYNAMODB_ENDPOINT',
  'AWS_ENDPOINT_URL_DYNAMODB',
  'AWS_ENDPOINT_URL',
] as const;

// Lee la primera variable no vacía de una lista de claves.
function readFirst(
  source: NodeJS.ProcessEnv,
  keys: readonly string[],
): string | undefined {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function readNodeEnvironment(source: NodeJS.ProcessEnv): NodeEnvironment {
  const value = source.NODE_ENV?.trim().toLowerCase();
  if (value === 'production' || value === 'test' || value === 'development') {
    return value;
  }
  return 'development';
}

function readPort(source: NodeJS.ProcessEnv): number {
  const rawPort = readFirst(source, ['PORT', 'HTTP_PORT', 'APP_PORT']);
  if (rawPort === undefined) {
    return DEFAULT_HTTP_PORT;
  }

  const parsedPort = Number(rawPort);
  if (
    Number.isInteger(parsedPort) &&
    parsedPort >= 1 &&
    parsedPort <= 65_535
  ) {
    return parsedPort;
  }
  return DEFAULT_HTTP_PORT;
}

// Las credenciales se leen solo del entorno del servidor; nunca se escriben en código.
function readCredentials(
  source: NodeJS.ProcessEnv,
): AwsCredentials | undefined {
  const accessKeyId = readFirst(source, [
    'AWS_ACCESS_KEY_ID',
    'DYNAMODB_ACCESS_KEY_ID',
  ]);
  const secretAccessKey = readFirst(source, [
    'AWS_SECRET_ACCESS_KEY',
    'DYNAMODB_SECRET_ACCESS_KEY',
  ]);

  if (accessKeyId === undefined || secretAccessKey === undefined) {
    return undefined;
  }

  const sessionToken = readFirst(source, [
    'AWS_SESSION_TOKEN',
    'DYNAMODB_SESSION_TOKEN',
  ]);

  return {
    accessKeyId,
    secretAccessKey,
    ...(sessionToken !== undefined ? { sessionToken } : {}),
  };
}

function readEndpoint(
  source: NodeJS.ProcessEnv,
  nodeEnv: NodeEnvironment,
): string | undefined {
  const configuredEndpoint = readFirst(source, ENDPOINT_KEYS);
  if (configuredEndpoint !== undefined) {
    return configuredEndpoint;
  }
  return nodeEnv === 'production' ? undefined : DEFAULT_DYNAMODB_ENDPOINT;
}

// Construye la configuración a partir del entorno. No lanza errores por variables
// ausentes: aplica valores por defecto locales para que el arranque nunca se caiga.
export function loadEnv(source: NodeJS.ProcessEnv = process.env): EnvConfig {
  const nodeEnv = readNodeEnvironment(source);
  const port = readPort(source);
  const host =
    readFirst(source, ['HTTP_HOST', 'HOST', 'APP_HOST']) ?? DEFAULT_HTTP_HOST;
  const region = readFirst(source, REGION_KEYS) ?? DEFAULT_AWS_REGION;
  const tableName =
    readFirst(source, TABLE_KEYS) ?? DEFAULT_DYNAMODB_TABLE;
  const endpoint = readEndpoint(source, nodeEnv);
  const credentials = readCredentials(source);

  const dynamoDbConfig: DynamoDbConfig = {
    region,
    tableName,
    ...(endpoint !== undefined ? { endpoint } : {}),
    ...(credentials !== undefined ? { credentials } : {}),
  };

  const awsConfig: AwsConfig = {
    region,
    ...(credentials !== undefined ? { credentials } : {}),
  };

  return {
    nodeEnv,
    environment: nodeEnv,
    isProduction: nodeEnv === 'production',
    isTest: nodeEnv === 'test',
    port,
    host,
    http: { host, port },
    region,
    tableName,
    ...(endpoint !== undefined ? { endpoint } : {}),
    awsRegion: region,
    dynamoDbTableName: tableName,
    ...(endpoint !== undefined ? { dynamoDbEndpoint: endpoint } : {}),
    dynamodb: dynamoDbConfig,
    dynamoDb: dynamoDbConfig,
    dynamoDB: dynamoDbConfig,
    aws: awsConfig,
    PORT: port,
    AWS_REGION: region,
    DYNAMODB_TABLE: tableName,
    DYNAMODB_TABLE_NAME: tableName,
    ...(endpoint !== undefined ? { DYNAMODB_ENDPOINT: endpoint } : {}),
  };
}

// Alias de carga de configuración, exportado con el nombre pedido por los consumidores.
export const loadEnvConfig = loadEnv;

let cachedEnvironment: EnvConfig | undefined;

export function getEnv(source?: NodeJS.ProcessEnv): EnvConfig {
  if (source !== undefined) {
    return loadEnv(source);
  }
  if (cachedEnvironment === undefined) {
    cachedEnvironment = loadEnv();
  }
  return cachedEnvironment;
}

export function resetEnvCache(): void {
  cachedEnvironment = undefined;
}

export const env: EnvConfig = getEnv();
export const config: EnvConfig = env;
export const environment: EnvConfig = env;

export const loadEnvironment = loadEnv;
export const loadConfig = loadEnv;
export const getEnvironment = getEnv;
export const getEnvConfig = getEnv;
export const getConfig = getEnv;
export default env;