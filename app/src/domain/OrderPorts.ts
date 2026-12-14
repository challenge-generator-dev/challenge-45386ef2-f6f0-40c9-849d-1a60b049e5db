import type { Order, OrderStatus } from './Order';

/**
 * Puerto de escritura: los casos de uso dependen de esta abstracción y nunca
 * de comandos, clientes ni tipos del SDK de DynamoDB.
 */
export interface OrderWriter {
  save(order: Order): Promise<void>;
  update(order: Order, expectedStatus: OrderStatus): Promise<void>;
}

/** Puerto de lectura para recuperar una orden por su clave de partición. */
export interface OrderReader {
  findById(orderId: string): Promise<Order | null>;
}

/** Puerto de eliminación de órdenes. */
export interface OrderDeleter {
  delete(orderId: string): Promise<void>;
}

/** Alias semántico para adaptadores orientados a consulta. */
export interface OrderStore extends OrderReader {}

/** Puerto compuesto que expone el repositorio completo de órdenes. */
export interface OrderRepository extends OrderWriter, OrderReader, OrderDeleter {}

/** Nombre alternativo del puerto para los composition roots. */
export type OrderPersistencePort = OrderRepository;