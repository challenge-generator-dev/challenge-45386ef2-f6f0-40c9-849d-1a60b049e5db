/** Códigos estables que la capa HTTP expone dentro de ErrorResponse. */
export type OrderErrorCode =
  | 'VALIDATION_ERROR'
  | 'ORDER_NOT_FOUND'
  | 'ORDER_ALREADY_EXISTS'
  | 'ORDER_CONFLICT'
  | 'INVALID_STATUS_TRANSITION'
  | 'ORDER_STATUS_CONFLICT'
  | 'PERSISTENCE_ERROR'
  | 'INTERNAL_ERROR';

export interface OrderErrorResponse {
  error: {
    code: string;
    message: string;
    details?: string[];
  };
}

/**
 * Raíz de la jerarquía de errores de dominio y aplicación.
 * Incluye el estado HTTP para que el manejador de errores no tenga que
 * conocer cada subclase ni filtrar detalles internos hacia el cliente.
 */
export class OrderError extends Error {
  public readonly code: OrderErrorCode;
  public readonly httpStatus: number;
  public readonly statusCode: number;
  public readonly details: string[];

  constructor(
    code: OrderErrorCode,
    message: string,
    httpStatus: number,
    details: readonly string[] = [],
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = new.target.name;
    this.code = code;
    this.httpStatus = httpStatus;
    this.statusCode = httpStatus;
    this.details = [...details];
    Object.setPrototypeOf(this, new.target.prototype);
  }

  toErrorResponse(): OrderErrorResponse {
    const body: OrderErrorResponse['error'] = {
      code: this.code,
      message: this.message,
    };

    if (this.details.length > 0) {
      body.details = [...this.details];
    }

    return { error: body };
  }
}

/** Error de validación de payloads o invariantes del dominio (HTTP 400). */
export class OrderValidationError extends OrderError {
  constructor(message: string, details: readonly string[] = [], options?: { cause?: unknown }) {
    super('VALIDATION_ERROR', message, 400, details, options);
  }
}

/** La orden solicitada no existe en la tabla (HTTP 404). */
export class OrderNotFoundError extends OrderError {
  public readonly orderId: string;

  constructor(orderId: string) {
    super('ORDER_NOT_FOUND', `Order ${orderId} was not found.`, 404, [`orderId: ${orderId}`]);
    this.orderId = orderId;
  }
}

/** Conflicto genérico de negocio, por ejemplo una orden que ya existe (HTTP 409). */
export class OrderConflictError extends OrderError {
  constructor(message: string, details: readonly string[] = [], options?: { cause?: unknown }) {
    super('ORDER_CONFLICT', message, 409, details, options);
  }
}

/** Conflicto al intentar crear una orden con un identificador ya registrado. */
export class OrderAlreadyExistsError extends OrderConflictError {
  public readonly orderId: string;

  constructor(orderId: string) {
    super(`Order ${orderId} already exists.`, [`orderId: ${orderId}`]);
    this.name = new.target.name;
    this.orderId = orderId;
    Object.defineProperty(this, 'code', { value: 'ORDER_ALREADY_EXISTS', enumerable: true });
  }
}

/** La transición de estado solicitada no pertenece al ciclo de vida de la orden. */
export class InvalidOrderStatusTransitionError extends OrderError {
  public readonly from: string;
  public readonly to: string;
  public readonly allowedTransitions: string[];

  constructor(from: string, to: string, allowedTransitions: readonly string[] = []) {
    const allowed = allowedTransitions.length > 0 ? allowedTransitions.join(', ') : 'none';
    super(
      'INVALID_STATUS_TRANSITION',
      `Cannot transition an order from ${from} to ${to}. Allowed transitions: ${allowed}.`,
      400,
      [`from: ${from}`, `to: ${to}`, `allowed: ${allowed}`],
    );
    this.from = from;
    this.to = to;
    this.allowedTransitions = [...allowedTransitions];
  }
}

/**
 * El expectedStatus recibido no coincide con el estado actual.
 * Se responde como 400 para respetar el contrato de actualización del reto.
 */
export class OrderConcurrencyError extends OrderError {
  constructor(orderId: string, expectedStatus: string, currentStatus: string) {
    super(
      'ORDER_STATUS_CONFLICT',
      `Order ${orderId} is in status ${currentStatus}, not ${expectedStatus}. Reload it and retry the update.`,
      400,
      [
        `orderId: ${orderId}`,
        `expectedStatus: ${expectedStatus}`,
        `currentStatus: ${currentStatus}`,
      ],
    );
  }
}

/**
 * Falla del adaptador de persistencia (HTTP 502). Conserva la causa original
 * para los logs, pero nunca la expone en la respuesta serializada.
 */
export class PersistenceError extends OrderError {
  constructor(message: string, options?: { cause?: unknown; details?: readonly string[] }) {
    super('PERSISTENCE_ERROR', message, 502, options?.details ?? [], { cause: options?.cause });
  }

  toErrorResponse(): OrderErrorResponse {
    return {
      error: {
        code: this.code,
        message: 'The persistence layer is temporarily unavailable.',
      },
    };
  }
}

/** Type guard usado por el manejador global de errores HTTP. */
export function isOrderError(error: unknown): error is OrderError {
  return error instanceof OrderError;
}

export {
  OrderValidationError as ValidationError,
  OrderNotFoundError as NotFoundError,
  OrderConflictError as ConflictError,
  InvalidOrderStatusTransitionError as InvalidStatusTransitionError,
  PersistenceError as OrderPersistenceError,
};