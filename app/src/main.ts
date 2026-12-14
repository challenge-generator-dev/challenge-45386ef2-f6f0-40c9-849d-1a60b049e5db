import type { Express } from 'express';
import { createApp } from './app';
import { createCompositionRoot } from './compositionRoot';
import { loadEnvConfig, type EnvConfig } from './config/env';
import { startServer } from './server';

const SERVICE_NAME = 'orders-api';

type StartServer = (
  app: Express,
  config: EnvConfig,
  host: string,
) => unknown | Promise<unknown>;

export async function bootstrap(): Promise<void> {
  const config = loadEnvConfig();
  const compositionRoot = createCompositionRoot(config);
  const app = createApp(compositionRoot);

  // El cliente de DynamoDB se construye sin abrir conexiones. El unico recurso
  // que se espera aqui es el servidor HTTP; una dependencia externa no debe
  // impedir que la aplicacion quede escuchando.
  const startHttpServer = startServer as unknown as StartServer;

  console.info(
    `[${SERVICE_NAME}] Starting HTTP server in ${config.nodeEnv} mode on ${config.host}:${config.port}.`,
  );

  await startHttpServer(app, config, config.host);
}

export async function main(): Promise<void> {
  await bootstrap();
}

if (require.main === module) {
  void main().catch((error: unknown) => {
    console.error(`[${SERVICE_NAME}] Failed to start the HTTP server.`, error);
    process.exitCode = 1;
  });
}