import type { Server } from 'node:http';
import type { Express } from 'express';
import { createApp } from './app';
import { createCompositionRoot } from './compositionRoot';
import type { AppContainer } from './compositionRoot';

const DEFAULT_HTTP_PORT = 3000;
const DEFAULT_HTTP_HOST = '0.0.0.0';

let httpServer: Server | undefined;
let shutdownHandlersRegistered = false;

interface HttpSettings {
  host: string;
  port: number;
}

function resolvePort(rawPort: string | undefined): number {
  if (rawPort === undefined || rawPort.trim().length === 0) {
    return DEFAULT_HTTP_PORT;
  }

  const parsedPort = Number(rawPort);
  if (Number.isInteger(parsedPort) && parsedPort >= 1 && parsedPort <= 65_535) {
    return parsedPort;
  }

  console.warn(`[server] Invalid PORT "${rawPort}". Using ${DEFAULT_HTTP_PORT}.`);
  return DEFAULT_HTTP_PORT;
}

function resolveHost(): string {
  const configuredHost =
    process.env.HTTP_HOST ?? process.env.HOST ?? process.env.APP_HOST;

  if (configuredHost === undefined || configuredHost.trim().length === 0) {
    return DEFAULT_HTTP_HOST;
  }

  return configuredHost.trim();
}

function resolveHttpSettings(): HttpSettings {
  return {
    host: resolveHost(),
    port: resolvePort(process.env.PORT),
  };
}

function registerGracefulShutdown(server: Server): void {
  if (shutdownHandlersRegistered) {
    return;
  }

  shutdownHandlersRegistered = true;

  const shutdown = (signal: NodeJS.Signals): void => {
    console.log(`[server] ${signal} received. Closing HTTP server.`);

    server.close((error?: Error) => {
      if (error !== undefined) {
        console.error(`[server] Error while closing HTTP server: ${error.message}`);
        process.exitCode = 1;
        return;
      }

      console.log('[server] HTTP server closed.');
    });
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

export function startServer(): Server {
  if (httpServer !== undefined) {
    return httpServer;
  }

  const container: AppContainer = createCompositionRoot();
  const app: Express = createApp(container);
  const settings = resolveHttpSettings();

  const server = app.listen(settings.port, settings.host, () => {
    console.log(
      `[server] Orders API listening on http://${settings.host}:${settings.port}`,
    );
  });

  httpServer = server;

  server.on('error', (error: Error) => {
    console.error(`[server] HTTP server error: ${error.message}`);
    process.exitCode = 1;
  });

  registerGracefulShutdown(server);

  return server;
}

export const bootstrap = startServer;
export const startHttpServer = startServer;
export default startServer;

// El arranque es idempotente para permitir que main.ts delegue explícitamente
// sin abrir un segundo listener ni duplicar los manejadores de señales.
startServer();