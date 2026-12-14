# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `app/src/application/CreateOrder.ts` — La pieza p1 (validación de entrada y caso de uso de creación, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/infrastructure/dynamodb/DynamoOrderWriter.ts` — La pieza p2 (persistencia condicional en DynamoDB y mapeo de errores del SDK, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/application/GetOrder.ts` — La pieza p3 (consulta por identificador y semántica de no encontrado, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/application/UpdateOrder.ts` — La pieza p4 (validación de cambios y reglas de transición de estado, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/infrastructure/dynamodb/DynamoOrderStore.ts` — La pieza p5 (GetItem y UpdateItem con mapeo entre items DynamoDB y dominio, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/application/DeleteOrder.ts` — La pieza p6 (caso de uso de borrado y semántica de idempotencia observable, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/infrastructure/http/OrderController.ts` — absorbida: fuga de la pieza p1
- `app/src/infrastructure/dynamodb/dynamoDbClient.ts` — absorbida: fuga de la pieza p2
- `app/src/infrastructure/dynamodb/DynamoOrderDeleter.ts` — absorbida: fuga de la pieza p2
- `app/src/domain/Order.ts` — absorbida: fuga de la pieza p4
- `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts` — absorbida: fuga de la pieza p4

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `app` | `app/` | practice, chapter | server | Node | Express, DynamoDB |
| `infra` | `infra/` | support | infra | Terraform (AWS) | Terraform |
| `infra-local` | (raiz) | support | infra | Compose local | DynamoDB |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate` — componente `infra` (support).
3. `cd app && npm install --no-audit --no-fund && npm run build` — componente `app` (practice, chapter).

### Contratos entre componentes

- `app` expone http (api: http://localhost:3000):
  - `POST /orders`
  - `GET /orders/:orderId`
  - `PUT /orders/:orderId`
  - `DELETE /orders/:orderId`

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `app/src/app.ts` — `Response.setHeader`: Se invoca `setHeader` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/server.ts` — `Express.listen`: Se invoca `listen` sobre `Express`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Backend, Especialidad Desarrollador, Tecnología Node, Advanced L2

### Brecha de conocimiento
CRUD de ordenes en DynamoDB expuesto por una API REST (corrida e2e c1-2)

### Misión / candidato
Persistir y consultar ordenes

### Reto
- Tema: CRUD de ordenes sobre DynamoDB
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de CRUD de órdenes en DynamoDB con API REST
- Tiempo estimado: 12 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración inicial y creación de órdenes — objetivo: Configurar el entorno de desarrollo y permitir la creación de nuevas órdenes. — entregable (NO resolver): Entorno de desarrollo configurado y API REST que permite crear órdenes en DynamoDB.
- Fase 2: Lectura y actualización de órdenes — objetivo: Implementar la funcionalidad para leer y actualizar órdenes existentes. — entregable (NO resolver): API REST que permite leer y actualizar órdenes en DynamoDB.
- Fase 3: Eliminación de órdenes y decisiones de diseño — objetivo: Implementar la funcionalidad para eliminar órdenes y tomar decisiones de diseño. — entregable (NO resolver): API REST que elimina órdenes en DynamoDB y documento breve de decisiones de diseño anclado a las piezas y a sus pruebas.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: app/package.json ===
{
  "name": "reto-express",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@aws-sdk/client-dynamodb": "3.1189.0",
    "@aws-sdk/lib-dynamodb": "3.1189.0",
    "@types/supertest": "7.2.1",
    "dotenv": "18.0.10",
    "express": "4.22.3",
    "tsx": "4.23.16",
    "zod": "4.6.7"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  },
  "infrastructure": {
    "tool": "Terraform",
    "resources": [
      "aws_dynamodb_table"
    ]
  }
}

// === ARCHIVO: app/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.test.ts",
    "src/**/*.spec.ts"
  ]
}

// === ARCHIVO: app/src/domain/Order.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  InvalidOrderStatusTransitionError,
  OrderConcurrencyError,
  OrderValidationError,
} from './OrderErrors';

/** Estados posibles de una orden dentro del flujo de negocio. */
export const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'CANCELLED'] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderItemInput {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  orderId: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
  items: OrderItem[];
  total: number;
}

export interface CreateOrderInput {
  orderId?: string;
  items: OrderItemInput[];
}

export interface UpdateOrderInput {
  expectedStatus: string;
  status?: string;
  items?: OrderItemInput[];
}

const ALLOWED_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: [],
  CANCELLED: [],
};

/** Type guard para validar estados recibidos desde HTTP o desde persistencia. */
export function isOrderStatus(value: unknown): value is OrderStatus {
  throw new Error('TODO(reto): isOrderStatus');
}

/** Redondea valores monetarios a dos decimales evitando residuos binarios. */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Valida los invariantes de los items y devuelve una copia normalizada.
 * Rechaza listas vacías, productos duplicados, cantidades no enteras o no positivas,
 * identificadores vacíos y precios inválidos.
 */
export function validateOrderItems(items: unknown): OrderItem[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new OrderValidationError('An order must contain at least one item.', ['items']);
  }

  const seenProducts = new Set<string>();

  return items.map((rawItem: unknown, index: number) => {
    if (typeof rawItem !== 'object' || rawItem === null) {
      throw new OrderValidationError('Each item must be an object.', [`items[${index}]`]);
    }

    const { productId, quantity, unitPrice } = rawItem as Record<string, unknown>;

    if (typeof productId !== 'string' || productId.trim().length === 0) {
      throw new OrderValidationError('productId must be a non-empty string.', [
        `items[${index}].productId`,
      ]);
    }

    const normalizedProductId = productId.trim();

    if (seenProducts.has(normalizedProductId)) {
      throw new OrderValidationError(
        `Product ${normalizedProductId} appears more than once in the order.`,
        [`items[${index}].productId`],
      );
    }

    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity <= 0) {
      throw new OrderValidationError('quantity must be a positive integer.', [
        `items[${index}].quantity`,
      ]);
    }

    if (typeof unitPrice !== 'number' || !Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new OrderValidationError('unitPrice must be a finite non-negative number.', [
        `items[${index}].unitPrice`,
      ]);
    }

    seenProducts.add(normalizedProductId);

    return {
      productId: normalizedProductId,
      quantity,
      unitPrice: roundMoney(unitPrice),
    };
  });
}

/** Verifica que una transición de estado esté permitida por el ciclo de vida. */
export function assertOrderStatusTransition(from: OrderStatus, to: OrderStatus): void {
  const allowed = ALLOWED_STATUS_TRANSITIONS[from];

  if (!allowed.includes(to)) {
    throw new InvalidOrderStatusTransitionError(from, to, allowed);
  }
}

/**
 * Aplica una actualización optimista sobre una orden ya existente.
 * El expectedStatus evita sobrescribir cambios concurrentes y las transiciones
 * inválidas se rechazan antes de llegar al adaptador de persistencia.
 */
export function applyOrderUpdate(
  order: Order,
  input: UpdateOrderInput,
  now: Date = new Date(),
): Order {
  throw new Error('TODO(reto): applyOrderUpdate');
}

// === ARCHIVO: app/src/domain/OrderPorts.ts ===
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

// === ARCHIVO: app/src/domain/OrderErrors.ts ===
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

// === ARCHIVO: app/src/application/CreateOrder.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { randomUUID } from 'crypto';

import {
  CreateOrderInput,
  Order,
  OrderItem,
  OrderItemInput,
  OrderStatus,
} from '../domain/Order';
import { OrderValidationError } from '../domain/OrderErrors';
import { OrderWriter } from '../domain/OrderPorts';

type OrderCreationWriter =
  | Pick<OrderWriter, 'save'>
  | { put(order: Order): Promise<void> };

const INITIAL_ORDER_STATUS: OrderStatus = 'PENDING';

export class CreateOrder {
  private readonly orderWriter: OrderCreationWriter;

  constructor(orderWriter: OrderCreationWriter) {
    this.orderWriter = orderWriter;
  }

  async execute(input: CreateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): execute');
  }

  private resolveOrderId(orderId: string | undefined): string {
    throw new Error('TODO(reto): resolveOrderId');
  }

  private normalizeItems(items: OrderItemInput[]): OrderItem[] {
    throw new Error('TODO(reto): normalizeItems');
  }

  private calculateTotal(items: OrderItem[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private roundMoney(value: number): number {
    throw new Error('TODO(reto): roundMoney');
  }
}

export default CreateOrder;

// === ARCHIVO: app/src/infrastructure/dynamodb/DynamoOrderWriter.ts ===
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

// === ARCHIVO: app/src/application/GetOrder.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Order } from '../domain/Order';
import {
  OrderNotFoundError,
  OrderValidationError,
} from '../domain/OrderErrors';
import { OrderReader } from '../domain/OrderPorts';

type OrderReaderByGet = {
  get(orderId: string): Promise<Order | null>;
};

type OrderReaderPort = OrderReader | OrderReaderByGet;

export class GetOrder {
  private readonly orderReader: OrderReaderPort;

  constructor(orderReader: OrderReaderPort) {
    this.orderReader = orderReader;
  }

  async execute(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): execute');
  }

  private async findOrder(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findOrder');
  }
}

export default GetOrder;

// === ARCHIVO: app/src/application/UpdateOrder.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Order,
  OrderItem,
  OrderItemInput,
  OrderStatus,
  UpdateOrderInput,
} from '../domain/Order';
import {
  OrderConcurrencyError,
  OrderNotFoundError,
  OrderValidationError,
} from '../domain/OrderErrors';
import { OrderRepository } from '../domain/OrderPorts';

export interface OrderUpdater {
  update(orderId: string, patch: UpdateOrderInput): Promise<Order>;
}

type OrderUpdatePort = OrderUpdater | OrderRepository;

const ORDER_STATUSES: readonly OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'CANCELLED',
];

const ORDER_STATUS_TRANSITIONS: Record<
  OrderStatus,
  readonly OrderStatus[]
> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: [],
  CANCELLED: [],
};

export class UpdateOrder {
  private readonly orderUpdater: OrderUpdatePort;

  constructor(orderUpdater: OrderUpdatePort) {
    this.orderUpdater = orderUpdater;
  }

  async execute(
    orderId: string,
    patch: UpdateOrderInput,
  ): Promise<Order> {
    throw new Error('TODO(reto): execute');
  }

  private async executeWithRepository(
    repository: OrderRepository,
    orderId: string,
    patch: UpdateOrderInput,
  ): Promise<Order> {
    throw new Error('TODO(reto): executeWithRepository');
  }

  private normalizeOrderId(orderId: string): string {
    throw new Error('TODO(reto): normalizeOrderId');
  }

  private normalizePatch(patch: UpdateOrderInput): UpdateOrderInput {
    throw new Error('TODO(reto): normalizePatch');
  }

  private normalizeItems(items: OrderItemInput[]): OrderItem[] {
    throw new Error('TODO(reto): normalizeItems');
  }

  private assertValidTransition(
    from: OrderStatus,
    to: OrderStatus,
  ): void {
    throw new Error('TODO(reto): assertValidTransition');
  }

  private isOrderStatus(value: string): value is OrderStatus {
    throw new Error('TODO(reto): isOrderStatus');
  }

  private isRepository(
    port: OrderUpdatePort,
  ): port is OrderRepository {
    throw new Error('TODO(reto): isRepository');
  }

  private calculateTotal(items: OrderItem[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private roundMoney(value: number): number {
    throw new Error('TODO(reto): roundMoney');
  }
}

export default UpdateOrder;

// === ARCHIVO: app/src/infrastructure/dynamodb/DynamoOrderStore.ts ===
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

// === ARCHIVO: app/src/application/DeleteOrder.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderDeleter } from '../domain/OrderPorts';
import { OrderNotFoundError, OrderValidationError } from '../domain/OrderErrors';

// El caso de uso interpreta el resultado del puerto: true o void significa
// borrado aplicado y false significa que no existía ninguna orden con ese id.
export interface OrderDeleterPort {
  delete(orderId: string): Promise<boolean | void>;
}

export class DeleteOrder {
  private readonly orderDeleter: OrderDeleter | OrderDeleterPort;

  constructor(orderDeleter: OrderDeleter | OrderDeleterPort) {
    if (!orderDeleter || typeof orderDeleter.delete !== 'function') {
      throw new Error('DeleteOrder requiere un puerto OrderDeleter.');
    }
    this.orderDeleter = orderDeleter;
  }

  async execute(orderId: string): Promise<void> {
    throw new Error('TODO(reto): execute');
  }
}

// === ARCHIVO: app/src/acceptance/f1.test.ts ===
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { PutCommand } from '@aws-sdk/lib-dynamodb';

import { CreateOrder } from '../application/CreateOrder';
import { Order } from '../domain/Order';
import {
  OrderAlreadyExistsError,
  OrderValidationError,
  PersistenceError,
} from '../domain/OrderErrors';
import { OrderWriter } from '../domain/OrderPorts';
import { DynamoOrderWriter } from '../infrastructure/dynamodb/DynamoOrderWriter';

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'order-123',
    status: 'PENDING',
    createdAt: '2025-01-15T10:00:00.000Z',
    items: [
      { productId: 'product-1', quantity: 2, unitPrice: 10 },
      { productId: 'product-2', quantity: 1, unitPrice: 5.5 },
    ],
    total: 25.5,
    ...overrides,
  };
}

async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Expected the operation to reject');
}

describe('CreateOrder', () => {
  it('creates and persists a valid order', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const writer = { save } as unknown as OrderWriter;
    const useCase = new CreateOrder(writer);

    const order = await useCase.execute({
      orderId: 'order-100',
      items: [
        { productId: 'product-1', quantity: 2, unitPrice: 10 },
        { productId: 'product-2', quantity: 1, unitPrice: 5.5 },
      ],
    });

    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(order);
    expect(order).toMatchObject({
      orderId: 'order-100',
      status: 'PENDING',
      total: 25.5,
      items: [
        { productId: 'product-1', quantity: 2, unitPrice: 10 },
        { productId: 'product-2', quantity: 1, unitPrice: 5.5 },
      ],
    });
    expect(typeof order.createdAt).toBe('string');
  });

  it('rejects an order without items', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const writer = { save } as unknown as OrderWriter;
    const useCase = new CreateOrder(writer);

    await expect(
      useCase.execute({ orderId: 'order-empty', items: [] }),
    ).rejects.toBeInstanceOf(OrderValidationError);

    expect(save).not.toHaveBeenCalled();
  });

  it('rejects a non-positive total', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const writer = { save } as unknown as OrderWriter;
    const useCase = new CreateOrder(writer);

    await expect(
      useCase.execute({
        orderId: 'order-zero',
        items: [{ productId: 'product-free', quantity: 1, unitPrice: 0 }],
      }),
    ).rejects.toBeInstanceOf(OrderValidationError);

    expect(save).not.toHaveBeenCalled();
  });

  it('propagates a duplicate order id', async () => {
    const duplicateError = new OrderAlreadyExistsError('order-duplicated');
    const save = jest.fn().mockRejectedValue(duplicateError);
    const writer = { save } as unknown as OrderWriter;
    const useCase = new CreateOrder(writer);

    const execution = useCase.execute({
      orderId: 'order-duplicated',
      items: [{ productId: 'product-1', quantity: 1, unitPrice: 20 }],
    });

    await expect(execution).rejects.toBe(duplicateError);
    expect(save).toHaveBeenCalledTimes(1);
  });
});

describe('DynamoOrderWriter', () => {
  it('writes the order with a conditional put', async () => {
    const send = jest.fn().mockResolvedValue({});
    const writer = new DynamoOrderWriter({
      dynamoClient: { send },
      tableName: 'orders-test',
    });
    const order = buildOrder();

    await writer.put(order);

    expect(send).toHaveBeenCalledTimes(1);
    const command = send.mock.calls[0][0] as PutCommand;
    expect(command).toBeInstanceOf(PutCommand);

    const input = command.input as {
      TableName: string;
      Item: Record<string, unknown>;
      ConditionExpression: string;
    };

    expect(input.TableName).toBe('orders-test');
    expect(input.ConditionExpression).toBe(
      'attribute_not_exists(orderId)',
    );
    expect(input.Item).toMatchObject({
      orderId: order.orderId,
      status: order.status,
      createdAt: order.createdAt,
      total: order.total,
      items: order.items,
    });
  });

  it('maps conditional check failure to duplicate order', async () => {
    const conditionalError = new ConditionalCheckFailedException({
      message: 'The conditional request failed',
      $metadata: {},
    });
    const send = jest.fn().mockRejectedValue(conditionalError);
    const writer = new DynamoOrderWriter({
      dynamoClient: { send },
      tableName: 'orders-test',
    });

    const error = await captureError(writer.put(buildOrder()));

    expect(error).toBeInstanceOf(OrderAlreadyExistsError);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('wraps unexpected client failures', async () => {
    const networkError = new Error('Network connection lost');
    const send = jest.fn().mockRejectedValue(networkError);
    const writer = new DynamoOrderWriter({
      dynamoClient: { send },
      tableName: 'orders-test',
    });

    const error = await captureError(writer.put(buildOrder()));

    expect(error).toBeInstanceOf(PersistenceError);
    expect((error as Error).cause).toBe(networkError);
    expect(send).toHaveBeenCalledTimes(1);
  });
});

// === ARCHIVO: app/src/acceptance/f2.test.ts ===
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { GetOrder } from '../application/GetOrder';
import { UpdateOrder } from '../application/UpdateOrder';
import type { Order } from '../domain/Order';
import { OrderNotFoundError, OrderValidationError, PersistenceError } from '../domain/OrderErrors';
import { DynamoOrderStore } from '../infrastructure/dynamodb/DynamoOrderStore';

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'order-1',
    status: 'PENDING',
    createdAt: '2026-01-01T00:00:00.000Z',
    items: [{ productId: 'product-1', quantity: 2, unitPrice: 10 }],
    total: 20,
    ...overrides,
  };
}

function buildDynamoItem(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    orderId: 'order-1',
    status: 'PENDING',
    createdAt: '2026-01-01T00:00:00.000Z',
    items: [{ productId: 'product-1', quantity: 2, unitPrice: 10 }],
    total: 20,
    ...overrides,
  };
}

function createStore(send: jest.Mock): DynamoOrderStore {
  return new DynamoOrderStore({ dynamoClient: { send }, tableName: 'orders-table' });
}

describe('GetOrder', () => {
  it('returns an existing order', async () => {
    const order = buildOrder();
    const reader = { get: jest.fn().mockResolvedValue(order) };
    const useCase = new GetOrder(reader);

    await expect(useCase.execute('order-1')).resolves.toBe(order);
    expect(reader.get).toHaveBeenCalledWith('order-1');
  });

  it('throws not found for an unknown id', async () => {
    const reader = { get: jest.fn().mockResolvedValue(null) };
    const useCase = new GetOrder(reader);

    const error = await useCase.execute('missing-order').then(
      () => null,
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(OrderNotFoundError);
    expect((error as OrderNotFoundError).orderId).toBe('missing-order');
  });

  it('does not hide repository failures', async () => {
    const failure = new PersistenceError('fallo de lectura');
    const reader = { get: jest.fn().mockRejectedValue(failure) };
    const useCase = new GetOrder(reader);

    await expect(useCase.execute('order-1')).rejects.toBe(failure);
  });
});

describe('UpdateOrder', () => {
  it('updates mutable fields of an existing order', async () => {
    const updatedOrder = buildOrder({ status: 'CONFIRMED' });
    const updater = { update: jest.fn().mockResolvedValue(updatedOrder) };
    const useCase = new UpdateOrder(updater);

    const result = await useCase.execute('order-1', {
      expectedStatus: 'PENDING',
      status: 'CONFIRMED',
    });

    expect(result).toBe(updatedOrder);
    expect(updater.update).toHaveBeenCalledWith(
      'order-1',
      expect.objectContaining({ status: 'CONFIRMED' }),
    );
  });

  it('rejects an empty patch', async () => {
    const updater = { update: jest.fn() };
    const useCase = new UpdateOrder(updater);

    await expect(
      useCase.execute('order-1', { expectedStatus: 'PENDING' }),
    ).rejects.toBeInstanceOf(OrderValidationError);
    expect(updater.update).not.toHaveBeenCalled();
  });

  it('rejects an invalid status transition', async () => {
    const repository = {
      findById: jest.fn().mockResolvedValue(buildOrder({ status: 'CANCELLED' })),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    const useCase = new UpdateOrder(repository);

    await expect(
      useCase.execute('order-1', { expectedStatus: 'CANCELLED', status: 'PENDING' }),
    ).rejects.toThrow(/transici|transition|CANCELLED|PENDING/i);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('propagates not found when the order does not exist', async () => {
    const failure = new OrderNotFoundError('order-1');
    const updater = { update: jest.fn().mockRejectedValue(failure) };
    const useCase = new UpdateOrder(updater);

    await expect(
      useCase.execute('order-1', { expectedStatus: 'PENDING', status: 'CONFIRMED' }),
    ).rejects.toBe(failure);
  });
});

describe('DynamoOrderStore', () => {
  it('reads and maps an item to an order', async () => {
    const send = jest.fn().mockResolvedValue({ Item: buildDynamoItem() });
    const store = createStore(send);

    const order = await store.get('order-1');

    expect(order).toEqual(buildOrder());
    const command = send.mock.calls[0][0];
    expect(command).toBeInstanceOf(GetCommand);
    expect(command.input).toEqual({
      TableName: 'orders-table',
      Key: { orderId: 'order-1' },
    });
  });

  it('returns null when the item is absent', async () => {
    const send = jest.fn().mockResolvedValue({});
    const store = createStore(send);

    await expect(store.get('missing-order')).resolves.toBeNull();
  });

  it('updates and returns the new attributes', async () => {
    const send = jest.fn().mockResolvedValue({
      Attributes: buildDynamoItem({
        status: 'CONFIRMED',
        updatedAt: '2026-01-02T00:00:00.000Z',
      }),
    });
    const store = createStore(send);

    const order = await store.update('order-1', {
      expectedStatus: 'PENDING',
      status: 'CONFIRMED',
    });

    expect(order.status).toBe('CONFIRMED');
    expect(order.orderId).toBe('order-1');

    const command = send.mock.calls[0][0];
    expect(command).toBeInstanceOf(UpdateCommand);
    expect(command.input).toEqual(
      expect.objectContaining({
        TableName: 'orders-table',
        Key: { orderId: 'order-1' },
        ConditionExpression: 'attribute_exists(orderId)',
        ReturnValues: 'ALL_NEW',
      }),
    );
    expect(command.input.UpdateExpression).toContain('#status = :status');
    expect(command.input.ExpressionAttributeValues).toEqual(
      expect.objectContaining({ ':status': 'CONFIRMED' }),
    );
  });

  it('maps conditional failure on update to not found', async () => {
    const conditionalFailure = new ConditionalCheckFailedException({
      message: 'The conditional request failed',
      $metadata: {},
    });
    const send = jest.fn().mockRejectedValue(conditionalFailure);
    const store = createStore(send);

    await expect(
      store.update('missing-order', { expectedStatus: 'PENDING', status: 'CONFIRMED' }),
    ).rejects.toBeInstanceOf(OrderNotFoundError);
  });

  it('wraps client failures', async () => {
    const failure = new Error('socket hang up');
    const send = jest.fn().mockRejectedValue(failure);
    const store = createStore(send);

    const readError = await store.get('order-1').then(
      () => null,
      (caught: unknown) => caught,
    );
    expect(readError).toBeInstanceOf(PersistenceError);
    expect((readError as PersistenceError).cause).toBe(failure);

    await expect(
      store.update('order-1', { expectedStatus: 'PENDING', status: 'CONFIRMED' }),
    ).rejects.toBeInstanceOf(PersistenceError);
  });
});

// === ARCHIVO: app/src/acceptance/f3.test.ts ===
import { DeleteOrder } from '../application/DeleteOrder';
import { OrderNotFoundError, OrderValidationError, PersistenceError } from '../domain/OrderErrors';

describe('DeleteOrder', () => {
  it('deletes an existing order', async () => {
    const orderDeleter = { delete: jest.fn().mockResolvedValue(true) };
    const useCase = new DeleteOrder(orderDeleter);

    await expect(useCase.execute('order-1')).resolves.toBeUndefined();
    expect(orderDeleter.delete).toHaveBeenCalledWith('order-1');
  });

  it('throws not found when nothing was deleted', async () => {
    const orderDeleter = { delete: jest.fn().mockResolvedValue(false) };
    const useCase = new DeleteOrder(orderDeleter);

    const error = await useCase.execute('missing-order').then(
      () => null,
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(OrderNotFoundError);
    expect((error as OrderNotFoundError).orderId).toBe('missing-order');
    expect(orderDeleter.delete).toHaveBeenCalledWith('missing-order');
  });

  it.each(['', '   '])('rejects an empty order id (%p)', async (invalidId) => {
    const orderDeleter = { delete: jest.fn() };
    const useCase = new DeleteOrder(orderDeleter);

    await expect(useCase.execute(invalidId)).rejects.toBeInstanceOf(OrderValidationError);
    expect(orderDeleter.delete).not.toHaveBeenCalled();
  });

  it('propagates persistence failures', async () => {
    const failure = new PersistenceError('fallo de borrado');
    const orderDeleter = { delete: jest.fn().mockRejectedValue(failure) };
    const useCase = new DeleteOrder(orderDeleter);

    await expect(useCase.execute('order-1')).rejects.toBe(failure);
  });
});

// === ARCHIVO: app/src/infrastructure/http/orderRequestSchemas.ts ===
import { z, type ZodError } from 'zod';
import { OrderValidationError } from '../../domain/OrderErrors';

export const HTTP_ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'CANCELLED'] as const;

const orderStatusSchema = z.enum(HTTP_ORDER_STATUSES);

const orderItemInputSchema = z
  .object({
    productId: z.string().trim().min(1, 'productId is required.'),
    quantity: z.number().int('quantity must be an integer.').positive('quantity must be greater than zero.'),
    unitPrice: z
      .number()
      .refine((value) => Number.isFinite(value), 'unitPrice must be a finite number.')
      .nonnegative('unitPrice cannot be negative.'),
  })
  .strict();

export const createOrderRequestSchema = z
  .object({
    orderId: z.string().trim().min(1, 'orderId cannot be empty.').optional(),
    items: z.array(orderItemInputSchema).min(1, 'items must contain at least one item.'),
  })
  .strict();

export const updateOrderRequestSchema = z
  .object({
    expectedStatus: orderStatusSchema,
    status: orderStatusSchema.optional(),
    items: z.array(orderItemInputSchema).min(1, 'items must contain at least one item.').optional(),
  })
  .strict();

export const orderIdParamsSchema = z
  .object({
    orderId: z.string().trim().min(1, 'orderId is required.'),
  })
  .strict();

export type CreateOrderRequest = z.infer<typeof createOrderRequestSchema>;
export type UpdateOrderRequest = z.infer<typeof updateOrderRequestSchema>;
export type OrderIdParams = z.infer<typeof orderIdParamsSchema>;
export type CreateOrderBody = CreateOrderRequest;
export type UpdateOrderBody = UpdateOrderRequest;

export const createOrderSchema = createOrderRequestSchema;
export const createOrderBodySchema = createOrderRequestSchema;
export const updateOrderSchema = updateOrderRequestSchema;
export const updateOrderBodySchema = updateOrderRequestSchema;
export const orderIdParamSchema = orderIdParamsSchema;

function toValidationError(message: string, error: ZodError): OrderValidationError {
  const details = error.issues.map((issue) => {
    const path = issue.path.map((segment) => String(segment)).join('.');
    return path.length > 0 ? `${path}: ${issue.message}` : issue.message;
  });

  return new OrderValidationError(message, details);
}

export function validateCreateOrderBody(payload: unknown): CreateOrderRequest {
  const result = createOrderRequestSchema.safeParse(payload);

  if (!result.success) {
    throw toValidationError('The create order request is invalid.', result.error);
  }

  return result.data;
}

export function validateUpdateOrderBody(payload: unknown): UpdateOrderRequest {
  const result = updateOrderRequestSchema.safeParse(payload);

  if (!result.success) {
    throw toValidationError('The update order request is invalid.', result.error);
  }

  return result.data;
}

export function validateOrderIdParams(payload: unknown): OrderIdParams {
  const result = orderIdParamsSchema.safeParse(payload);

  if (!result.success) {
    throw toValidationError('The order identifier is invalid.', result.error);
  }

  return result.data;
}

export const parseCreateOrderRequest = validateCreateOrderBody;
export const parseUpdateOrderRequest = validateUpdateOrderBody;
export const parseOrderIdParams = validateOrderIdParams;

// === ARCHIVO: app/src/infrastructure/http/OrderController.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { Request, Response } from 'express';
import { CreateOrder } from '../../application/CreateOrder';
import { DeleteOrder } from '../../application/DeleteOrder';
import { GetOrder } from '../../application/GetOrder';
import { UpdateOrder } from '../../application/UpdateOrder';
import type { Order } from '../../domain/Order';
import { OrderError, OrderValidationError } from '../../domain/OrderErrors';
import {
  validateCreateOrderBody,
  validateOrderIdParams,
  validateUpdateOrderBody,
} from './orderRequestSchemas';

type CreateOrderExecutor = Pick<CreateOrder, 'execute'>;
type GetOrderExecutor = Pick<GetOrder, 'execute'>;
type UpdateOrderExecutor = Pick<UpdateOrder, 'execute'>;
type DeleteOrderExecutor = Pick<DeleteOrder, 'execute'>;

export interface OrderControllerDependencies {
  readonly createOrder: CreateOrderExecutor;
  readonly getOrder: GetOrderExecutor;
  readonly updateOrder: UpdateOrderExecutor;
  readonly deleteOrder: DeleteOrderExecutor;
}

interface OrderEnvelope {
  data: Order;
}

function toEnvelope(order: Order): OrderEnvelope {
  return { data: order };
}

function isDependencyBag(value: unknown): value is OrderControllerDependencies {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    'createOrder' in candidate &&
    'getOrder' in candidate &&
    'updateOrder' in candidate &&
    'deleteOrder' in candidate
  );
}

/**
 * Adaptador HTTP de órdenes. Solo traduce request/response: valida la forma
 * con Zod y delega en los casos de uso. No contiene reglas de negocio.
 */
export class OrderController {
  private readonly createOrderUseCase: CreateOrderExecutor;
  private readonly getOrderUseCase: GetOrderExecutor;
  private readonly updateOrderUseCase: UpdateOrderExecutor;
  private readonly deleteOrderUseCase: DeleteOrderExecutor;

  constructor(dependencies: OrderControllerDependencies);
  constructor(
    createOrder: CreateOrderExecutor,
    getOrder: GetOrderExecutor,
    updateOrder: UpdateOrderExecutor,
    deleteOrder: DeleteOrderExecutor,
  );
  constructor(
    dependenciesOrWriter: OrderControllerDependencies | CreateOrderExecutor,
    getOrder?: GetOrderExecutor,
    updateOrder?: UpdateOrderExecutor,
    deleteOrder?: DeleteOrderExecutor,
  ) {
    if (isDependencyBag(dependenciesOrWriter)) {
      this.createOrderUseCase = dependenciesOrWriter.createOrder;
      this.getOrderUseCase = dependenciesOrWriter.getOrder;
      this.updateOrderUseCase = dependenciesOrWriter.updateOrder;
      this.deleteOrderUseCase = dependenciesOrWriter.deleteOrder;
      return;
    }

    if (!getOrder || !updateOrder || !deleteOrder) {
      throw new TypeError('OrderController requires all order use cases.');
    }

    this.createOrderUseCase = dependenciesOrWriter;
    this.getOrderUseCase = getOrder;
    this.updateOrderUseCase = updateOrder;
    this.deleteOrderUseCase = deleteOrder;
  }

  public readonly createOrder = async (req: Request, res: Response): Promise<void> => {
    throw new Error('TODO(reto): createOrder');
  };

  public readonly getOrder = async (req: Request, res: Response): Promise<void> => {
    throw new Error('TODO(reto): getOrder');
  };

  public readonly updateOrder = async (req: Request, res: Response): Promise<void> => {
    throw new Error('TODO(reto): updateOrder');
  };

  public readonly deleteOrder = async (req: Request, res: Response): Promise<void> => {
    throw new Error('TODO(reto): deleteOrder');
  };

  private sendError(res: Response, error: unknown): void {
    if (error instanceof OrderValidationError) {
      res.status(error.httpStatus).json(error.toErrorResponse());
      return;
    }

    if (error instanceof OrderError) {
      res.status(error.httpStatus).json(error.toErrorResponse());
      return;
    }

    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred.',
      },
    });
  }
}

// === ARCHIVO: app/src/infrastructure/http/orderRoutes.ts ===
import {
  NextFunction,
  Request,
  RequestHandler,
  Response,
  Router,
} from 'express';
import type { OrderController } from './OrderController';

type ControllerAction = (
  request: Request,
  response: Response,
  next: NextFunction,
) => unknown;

type ControllerMethodContainer = Record<string, unknown>;

const ACTION_NAMES = {
  createOrder: ['createOrder', 'create', 'store', 'handleCreateOrder'],
  getOrder: [
    'getOrder',
    'getOrderById',
    'getById',
    'findById',
    'get',
    'show',
    'handleGetOrder',
  ],
  updateOrder: [
    'updateOrder',
    'update',
    'replace',
    'handleUpdateOrder',
  ],
  deleteOrder: [
    'deleteOrder',
    'delete',
    'remove',
    'destroy',
    'handleDeleteOrder',
  ],
} as const;

function resolveControllerAction(
  controller: OrderController,
  candidateNames: readonly string[],
): ControllerAction | undefined {
  const methods = controller as unknown as ControllerMethodContainer;

  for (const methodName of candidateNames) {
    const candidate = methods[methodName];

    if (typeof candidate === 'function') {
      return (candidate as ControllerAction).bind(controller);
    }
  }

  return undefined;
}

function toRequestHandler(
  controller: OrderController,
  candidateNames: readonly string[],
): RequestHandler {
  let cachedAction: ControllerAction | undefined;

  return (request: Request, response: Response, next: NextFunction): void => {
    if (!cachedAction) {
      cachedAction = resolveControllerAction(controller, candidateNames);
    }

    if (!cachedAction) {
      next(
        new Error(
          `OrderController does not expose any of these actions: ${candidateNames.join(', ')}`,
        ),
      );
      return;
    }

    try {
      // Los controladores pueden ser síncronos o asíncronos; Express 4 no
      // captura automáticamente los rechazos de promesas.
      Promise.resolve(cachedAction(request, response, next)).catch(next);
    } catch (error) {
      next(error);
    }
  };
}

function preserveHealthRoute(handler: RequestHandler): RequestHandler {
  return (request: Request, response: Response, next: NextFunction): void => {
    if (request.params.orderId === 'health') {
      next();
      return;
    }

    handler(request, response, next);
  };
}

export function createOrderRouter(orderController: OrderController): Router {
  if (!orderController) {
    throw new TypeError('An OrderController instance is required to register order routes.');
  }

  const router = Router();

  const createOrderHandler = toRequestHandler(
    orderController,
    ACTION_NAMES.createOrder,
  );
  const getOrderHandler = toRequestHandler(
    orderController,
    ACTION_NAMES.getOrder,
  );
  const updateOrderHandler = toRequestHandler(
    orderController,
    ACTION_NAMES.updateOrder,
  );
  const deleteOrderHandler = toRequestHandler(
    orderController,
    ACTION_NAMES.deleteOrder,
  );

  const collectionPaths = ['/orders', '/'];
  const itemPaths = ['/orders/:orderId', '/:orderId'];

  router.post(collectionPaths, createOrderHandler);

  router.get('/orders/:orderId', getOrderHandler);
  router.get('/:orderId', preserveHealthRoute(getOrderHandler));

  router.put(itemPaths, updateOrderHandler);
  router.delete(itemPaths, deleteOrderHandler);

  return router;
}

export const orderRoutes = createOrderRouter;
export const createOrderRoutes = createOrderRouter;
export const registerOrderRoutes = createOrderRouter;

export default createOrderRouter;

// === ARCHIVO: app/src/config/env.ts ===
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

// === ARCHIVO: app/src/infrastructure/dynamodb/dynamoDbClient.ts ===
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

// === ARCHIVO: app/src/infrastructure/dynamodb/orderMapper.ts ===
import type { Order, OrderItem } from '../../domain/Order';

export interface DynamoOrderItemRecord {
  productId: string;
  quantity: number;
  unitPrice: number;
  [attribute: string]: unknown;
}

export interface OrderRecord {
  orderId: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  items: DynamoOrderItemRecord[];
  total: number;
  [attribute: string]: unknown;
}

export type OrderRecordInput = OrderRecord | Record<string, unknown>;
export type DynamoOrderRecord = OrderRecord;
export type OrderPersistenceRecord = OrderRecord;
export type OrderDynamoRecord = OrderRecord;
export type OrderItemRecord = DynamoOrderItemRecord;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function readNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function calculateTotal(items: readonly OrderItem[]): number {
  const total = items.reduce(
    (accumulator, item) => accumulator + item.quantity * item.unitPrice,
    0,
  );
  return roundMoney(total);
}

function mapOrderItem(value: unknown): OrderItem | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const productId = readString(value.productId);
  const quantity = readNumber(value.quantity);
  const unitPrice = readNumber(value.unitPrice);

  if (
    productId === undefined ||
    quantity === undefined ||
    !Number.isInteger(quantity) ||
    quantity <= 0 ||
    unitPrice === undefined ||
    unitPrice < 0
  ) {
    return undefined;
  }

  return {
    productId,
    quantity,
    unitPrice: roundMoney(unitPrice),
  };
}

function mapOrderItems(value: unknown): OrderItem[] | undefined {
  if (!Array.isArray(value) || value.length === 0) {
    return undefined;
  }

  const items: OrderItem[] = [];
  const productIds = new Set<string>();

  for (const rawItem of value) {
    const item = mapOrderItem(rawItem);
    if (item === undefined || productIds.has(item.productId)) {
      return undefined;
    }
    productIds.add(item.productId);
    items.push(item);
  }

  return items;
}

/**
 * Traduce entre la entidad Order y el registro persistido en DynamoDB.
 * No aplica reglas de negocio: solo normaliza forma y tipos.
 */
export class OrderMapper {
  public toRecord(order: Order): OrderRecord {
    const items = Array.isArray(order.items)
      ? order.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: roundMoney(item.unitPrice),
        }))
      : [];

    const total = Number.isFinite(order.total)
      ? roundMoney(order.total)
      : calculateTotal(items);

    return {
      orderId: order.orderId,
      status: order.status,
      createdAt: order.createdAt,
      ...(typeof order.updatedAt === 'string' && order.updatedAt.trim().length > 0
        ? { updatedAt: order.updatedAt }
        : {}),
      items,
      total,
    };
  }

  public toDomain(record: OrderRecordInput): Order | undefined {
    if (!isRecord(record)) {
      return undefined;
    }

    const orderId = readString(record.orderId);
    const rawStatus = readString(record.status);
    const createdAt = readString(record.createdAt);
    const updatedAt = readString(record.updatedAt);
    const items = mapOrderItems(record.items);
    const persistedTotal = readNumber(record.total);

    if (
      orderId === undefined ||
      rawStatus === undefined ||
      !isOrderStatusValue(rawStatus) ||
      createdAt === undefined ||
      items === undefined ||
      persistedTotal === undefined ||
      persistedTotal < 0
    ) {
      return undefined;
    }

    const order: Order = {
      orderId,
      status: rawStatus,
      createdAt,
      items,
      total: roundMoney(persistedTotal),
    };

    if (updatedAt !== undefined) {
      order.updatedAt = updatedAt;
    }

    return order;
  }
}

function isOrderStatusValue(value: string): value is Order['status'] {
  return value === 'PENDING' || value === 'CONFIRMED' || value === 'SHIPPED' || value === 'CANCELLED';
}

export const orderMapper = new OrderMapper();

export function mapOrderToRecord(order: Order): OrderRecord {
  return orderMapper.toRecord(order);
}

export function mapRecordToOrder(record: OrderRecordInput): Order | undefined {
  return orderMapper.toDomain(record);
}

export default orderMapper;

// === ARCHIVO: app/src/infrastructure/dynamodb/DynamoOrderDeleter.ts ===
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

// === ARCHIVO: app/src/infrastructure/dynamodb/DynamoOrderRepository.ts ===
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

// === ARCHIVO: app/src/infrastructure/http/orderErrorHandler.ts ===
import type { NextFunction, Request, Response } from 'express';
import {
  OrderConflictError,
  OrderError,
  OrderNotFoundError,
  OrderValidationError,
  PersistenceError,
} from '../../domain/OrderErrors';

interface ErrorResponseBody {
  error: {
    code: string;
    message: string;
    details?: string[];
  };
}

interface HttpErrorPayload {
  statusCode: number;
  body: ErrorResponseBody;
}

interface ZodLikeError {
  issues: unknown[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((entry) => typeof entry === 'string')
  );
}

function isErrorResponseBody(value: unknown): value is ErrorResponseBody {
  if (!isRecord(value) || !isRecord(value.error)) {
    return false;
  }

  const details = value.error.details;

  return (
    typeof value.error.code === 'string' &&
    typeof value.error.message === 'string' &&
    (details === undefined || isStringArray(details))
  );
}

function isZodLikeError(error: unknown): error is ZodLikeError {
  return (
    isRecord(error) &&
    error.name === 'ZodError' &&
    Array.isArray(error.issues)
  );
}

function isMalformedJsonError(error: unknown): boolean {
  if (!(error instanceof SyntaxError)) {
    return false;
  }

  const candidate = error as SyntaxError & {
    status?: unknown;
    type?: unknown;
  };

  return (
    candidate.status === 400 ||
    candidate.type === 'entity.parse.failed'
  );
}

function normalizeStatusCode(value: unknown, fallback: number): number {
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < 400 ||
    value > 599
  ) {
    return fallback;
  }

  return value;
}

function fallbackStatusFor(error: OrderError): number {
  if (error instanceof OrderValidationError) {
    return 400;
  }

  if (error instanceof OrderNotFoundError) {
    return 404;
  }

  if (error instanceof OrderConflictError) {
    return 409;
  }

  if (error instanceof PersistenceError) {
    return 502;
  }

  return 500;
}

function formatZodIssue(issue: unknown): string | undefined {
  if (!isRecord(issue)) {
    return undefined;
  }

  const message =
    typeof issue.message === 'string' ? issue.message : 'Invalid value';
  const path = Array.isArray(issue.path)
    ? issue.path
        .filter(
          (segment): segment is string | number =>
            typeof segment === 'string' || typeof segment === 'number',
        )
        .join('.')
    : '';

  return path.length > 0 ? `${path}: ${message}` : message;
}

function zodErrorPayload(error: ZodLikeError): HttpErrorPayload {
  const details = error.issues
    .map(formatZodIssue)
    .filter((detail): detail is string => detail !== undefined);

  return {
    statusCode: 400,
    body: {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        ...(details.length > 0 ? { details } : {}),
      },
    },
  };
}

function malformedJsonPayload(): HttpErrorPayload {
  return {
    statusCode: 400,
    body: {
      error: {
        code: 'INVALID_JSON',
        message: 'Request body contains invalid JSON',
      },
    },
  };
}

function domainErrorBody(
  error: OrderError,
  statusCode: number,
): ErrorResponseBody {
  let body: ErrorResponseBody | undefined;

  try {
    const candidate: unknown = error.toErrorResponse();

    if (isErrorResponseBody(candidate)) {
      body = {
        error: {
          code: candidate.error.code,
          message: candidate.error.message,
          ...(candidate.error.details &&
          candidate.error.details.length > 0
            ? { details: [...candidate.error.details] }
            : {}),
        },
      };
    }
  } catch {
    body = undefined;
  }

  if (!body) {
    body = {
      error: {
        code: error.code,
        message: error.message,
        ...(error.details.length > 0
          ? { details: [...error.details] }
          : {}),
      },
    };
  }

  if (statusCode >= 500) {
    body.error.message =
      statusCode === 502
        ? 'The order service is temporarily unavailable'
        : 'An unexpected error occurred';
    delete body.error.details;
  }

  return body;
}

function domainErrorPayload(error: OrderError): HttpErrorPayload {
  const fallbackStatus = fallbackStatusFor(error);
  const statusCode =
    error instanceof PersistenceError
      ? 502
      : normalizeStatusCode(error.httpStatus, fallbackStatus);

  return {
    statusCode,
    body: domainErrorBody(error, statusCode),
  };
}

function internalErrorPayload(): HttpErrorPayload {
  return {
    statusCode: 500,
    body: {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
      },
    },
  };
}

export function resolveOrderHttpError(error: unknown): HttpErrorPayload {
  if (error instanceof OrderError) {
    return domainErrorPayload(error);
  }

  if (isZodLikeError(error)) {
    return zodErrorPayload(error);
  }

  if (isMalformedJsonError(error)) {
    return malformedJsonPayload();
  }

  return internalErrorPayload();
}

export function orderErrorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  next: NextFunction,
): void {
  if (response.headersSent) {
    next(error);
    return;
  }

  const payload = resolveOrderHttpError(error);
  response.status(payload.statusCode).json(payload.body);
}

export const errorHandler = orderErrorHandler;
export const handleError = orderErrorHandler;

export default orderErrorHandler;

// === ARCHIVO: app/src/main.ts ===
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

// === ARCHIVO: app/src/compositionRoot.ts ===
import { CreateOrder } from './application/CreateOrder';
import { DeleteOrder } from './application/DeleteOrder';
import { GetOrder } from './application/GetOrder';
import { UpdateOrder } from './application/UpdateOrder';
import { loadEnvConfig, type EnvConfig } from './config/env';
import type { OrderRepository } from './domain/OrderPorts';
import {
  createDynamoDbClient,
  type DynamoDbClient,
} from './infrastructure/dynamodb/dynamoDbClient';
import { DynamoOrderRepository } from './infrastructure/dynamodb/DynamoOrderRepository';
import { OrderController } from './infrastructure/http/OrderController';

export interface OrderUseCases {
  readonly createOrder: CreateOrder;
  readonly getOrder: GetOrder;
  readonly updateOrder: UpdateOrder;
  readonly deleteOrder: DeleteOrder;
}

export interface CompositionRoot {
  readonly config: EnvConfig;
  readonly dynamoDbClient: DynamoDbClient;
  readonly orderRepository: OrderRepository;
  readonly useCases: OrderUseCases;
  readonly createOrder: CreateOrder;
  readonly getOrder: GetOrder;
  readonly updateOrder: UpdateOrder;
  readonly deleteOrder: DeleteOrder;
  readonly orderController: OrderController;
}

export interface CompositionRootOverrides {
  readonly dynamoDbClient?: DynamoDbClient;
  readonly orderRepository?: OrderRepository;
}

export type AppCompositionRoot = CompositionRoot;
export type ApplicationDependencies = CompositionRoot;

// Contenedor de aplicación: alias del composition root con el nombre pedido por server.ts.
export type AppContainer = CompositionRoot;

// Ensambla las dependencias en la raíz. No abre conexiones: el cliente de DynamoDB es perezoso.
export function createCompositionRoot(
  config: EnvConfig = loadEnvConfig(),
  overrides: CompositionRootOverrides = {},
): CompositionRoot {
  const dynamoDbClient =
    overrides.dynamoDbClient ?? createDynamoDbClient(config.dynamodb);

  const orderRepository: OrderRepository =
    overrides.orderRepository ??
    new DynamoOrderRepository({
      dynamoClient: dynamoDbClient,
      tableName: config.dynamodb.tableName,
    });

  const createOrder = new CreateOrder(orderRepository);
  const getOrder = new GetOrder(orderRepository);
  const updateOrder = new UpdateOrder(orderRepository);
  const deleteOrder = new DeleteOrder(orderRepository);

  const useCases: OrderUseCases = {
    createOrder,
    getOrder,
    updateOrder,
    deleteOrder,
  };

  const orderController = new OrderController({
    createOrder,
    getOrder,
    updateOrder,
    deleteOrder,
  });

  return {
    config,
    dynamoDbClient,
    orderRepository,
    useCases,
    createOrder,
    getOrder,
    updateOrder,
    deleteOrder,
    orderController,
  };
}

export const buildCompositionRoot = createCompositionRoot;
export const composeApplication = createCompositionRoot;

export default createCompositionRoot;

// === ARCHIVO: app/src/app.ts ===
import express, {
  type Express,
  type Request,
  type Response,
} from 'express';
import {
  createCompositionRoot,
  type CompositionRoot,
} from './compositionRoot';
import { OrderController } from './infrastructure/http/OrderController';
import { orderErrorHandler } from './infrastructure/http/orderErrorHandler';
import { createOrderRoutes } from './infrastructure/http/orderRoutes';

const SERVICE_NAME = 'orders-api';

export interface AppDependencies {
  readonly orderController: OrderController;
}

export type AppFactoryDependencies = AppDependencies | OrderController;
export type Application = Express;

function isAppDependencies(
  dependencies: AppFactoryDependencies,
): dependencies is AppDependencies {
  return (
    typeof dependencies === 'object' &&
    dependencies !== null &&
    'orderController' in dependencies
  );
}

function resolveOrderController(
  dependencies?: AppFactoryDependencies,
): OrderController {
  if (dependencies === undefined) {
    return createCompositionRoot().orderController;
  }

  if (isAppDependencies(dependencies)) {
    return dependencies.orderController;
  }

  return dependencies;
}

function healthHandler(_request: Request, response: Response): void {
  response.status(200).json({
    status: 'ok',
    service: SERVICE_NAME,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  });
}

function notFoundHandler(request: Request, response: Response): void {
  response.status(404).json({
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: 'The requested route does not exist.',
      details: [`${request.method} ${request.originalUrl}`],
    },
  });
}

export function createApp(
  dependencies?: AppFactoryDependencies | CompositionRoot,
): Express {
  const orderController = resolveOrderController(
    dependencies as AppFactoryDependencies | undefined,
  );
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', false);

  app.use((request, response, next) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'no-referrer');

    if (request.path.startsWith('/orders')) {
      response.setHeader('Cache-Control', 'no-store');
    }

    next();
  });

  // El health check se registra antes del router y no consulta DynamoDB.
  app.get('/health', healthHandler);
  app.get('/healthz', healthHandler);

  app.use(express.json({ limit: '1mb', strict: true }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));

  app.use(createOrderRoutes(orderController));
  app.use(notFoundHandler);
  app.use(orderErrorHandler);

  return app;
}

export const buildApp = createApp;

export default createApp;

// === ARCHIVO: app/src/server.ts ===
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

// === ARCHIVO: infra/versions.tf ===
terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 5.100.0"
    }
  }
}

// === ARCHIVO: infra/providers.tf ===
provider "aws" {
  region = "us-east-1"
}

// === ARCHIVO: infra/modules/orders/main.tf ===
locals {
  partition_key_name = "orderId"

  # El nombre explícito tiene prioridad; el nombre derivado evita colisiones entre ambientes.
  resolved_table_name = var.table_name != "" ? var.table_name : "orders-${var.environment}"

  default_tags = {
    Name        = local.resolved_table_name
    Environment = var.environment
    ManagedBy   = "Terraform"
    Domain      = "orders"
  }

  # Las etiquetas obligatorias prevalecen sobre valores personalizados con la misma clave.
  resource_tags = merge(var.tags, local.default_tags)
}

resource "aws_dynamodb_table" "orders" {
  name         = local.resolved_table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = local.partition_key_name

  deletion_protection_enabled = var.deletion_protection_enabled

  attribute {
    name = local.partition_key_name
    type = "S"
  }

  # Sin kms_key_arn se utiliza la clave administrada por AWS para DynamoDB.
  server_side_encryption {
    enabled = true
  }

  point_in_time_recovery {
    enabled = true
  }

  tags = local.resource_tags
}

// === ARCHIVO: infra/modules/orders/variables.tf ===
variable "table_name" {
  description = "Nombre exacto de la tabla DynamoDB. Si se deja vacío, el módulo utiliza orders-<environment>."
  type        = string
  default     = ""

  validation {
    condition     = var.table_name == "" || can(regex("^[a-zA-Z0-9_.-]{3,255}$", var.table_name))
    error_message = "table_name debe tener entre 3 y 255 caracteres y usar solo letras, números, guiones, puntos o guiones bajos."
  }
}

variable "environment" {
  description = "Ambiente de despliegue utilizado para componer el nombre y etiquetar la tabla."
  type        = string
  default     = "dev"

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]{0,30}[a-z0-9]$", var.environment))
    error_message = "environment debe comenzar y terminar con una letra minúscula o número, y contener solo letras minúsculas, números y guiones."
  }
}

variable "tags" {
  description = "Etiquetas adicionales aplicadas a la tabla para clasificación, propiedad y control de costos."
  type        = map(string)
  default     = {}

  validation {
    condition = (
      length(var.tags) <= 50 &&
      alltrue([
        for key, value in var.tags :
        length(trimspace(key)) > 0 && length(trimspace(value)) > 0
      ])
    )
    error_message = "tags admite hasta 50 entradas y no debe contener claves ni valores vacíos."
  }
}

variable "deletion_protection_enabled" {
  description = "Impide eliminar la tabla mediante la API de DynamoDB. Puede desactivarse únicamente en ambientes efímeros de desarrollo."
  type        = bool
  default     = false
}

// === ARCHIVO: infra/modules/orders/outputs.tf ===
output "table_name" {
  description = "Nombre físico de la tabla de órdenes; debe utilizarse como configuración del repositorio de la aplicación."
  value       = aws_dynamodb_table.orders.name
}

output "table_arn" {
  description = "ARN completo de la tabla de órdenes, destinado a componer permisos IAM de mínimo privilegio."
  value       = aws_dynamodb_table.orders.arn
}

output "table_key_name" {
  description = "Nombre de la clave de partición de la tabla. El contrato del dominio exige orderId para localizar cada orden."
  value       = aws_dynamodb_table.orders.hash_key
}

output "table_id" {
  description = "Identificador lógico asignado por DynamoDB; permite referenciar la tabla sin exponer información sensible."
  value       = aws_dynamodb_table.orders.id
}

// === ARCHIVO: infra/environments/dev/terraform.tfvars ===
# Configuracion del ambiente efimero de desarrollo.
# Desde el directorio infra, aplicar con:
# terraform plan -var-file="environments/dev/terraform.tfvars"
#
# El archivo contiene unicamente parametros no sensibles. Las credenciales se
# resuelven mediante la cadena de autenticacion del AWS Provider, sin access
# keys, secret keys ni perfiles personales embebidos en el repositorio.

environment = "dev"

# Un valor vacio delega el nombre al modulo, que compone orders-dev a partir
# del ambiente. Asi se evita duplicar convenciones y se mantiene un nombre
# reproducible entre despliegues.
table_name = ""

# El ambiente de desarrollo puede destruirse para contener costos y repetir
# pruebas de infraestructura. Los ambientes persistentes deben sobrescribir
# este valor como true.
deletion_protection_enabled = false

tags = {
  Application        = "orders-crud"
  Component          = "dynamodb-orders"
  Environment        = "dev"
  ManagedBy          = "Terraform"
  Owner              = "platform-engineering"
  CostCenter         = "engineering-development"
  DataClassification = "internal"
  Repository         = "orders-crud-dynamodb"
  Lifecycle          = "ephemeral"
}

// === ARCHIVO: infra/variables.tf ===
# Variables de entrada de la composición raíz.
# Los valores se inyectan mediante terraform.tfvars o mediante -var-file;
# no se declaran credenciales ni secretos en este archivo.

variable "region" {
  description = "Región de AWS donde se despliegan la tabla y los recursos asociados. Debe mantenerse alineada con la región efectiva del provider."
  type        = string
  default     = "us-east-1"
  nullable    = false

  validation {
    condition     = can(regex("^[a-z]{2}(-[a-z0-9]+)+-\\d$", var.region))
    error_message = "region debe tener un formato válido de región AWS, por ejemplo us-east-1, eu-west-1 o ap-southeast-2."
  }
}

variable "project" {
  description = "Nombre corto del proyecto. Se utiliza para identificar los recursos mediante etiquetas y para mantener una nomenclatura reproducible entre ambientes."
  type        = string
  default     = "orders-api"
  nullable    = false

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$", var.project))
    error_message = "project debe tener entre 3 y 32 caracteres, comenzar y terminar con una letra minúscula o número, y contener únicamente letras minúsculas, números y guiones."
  }
}

variable "environment" {
  description = "Ambiente de despliegue. Forma parte de la identificación del recurso y permite separar desarrollo, pruebas y producción."
  type        = string
  default     = "dev"
  nullable    = false

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]{0,30}[a-z0-9]$", var.environment))
    error_message = "environment debe comenzar y terminar con una letra minúscula o número, y contener solo letras minúsculas, números y guiones."
  }
}

variable "table_name" {
  description = "Nombre explícito de la tabla DynamoDB. Si se deja vacío, el módulo utiliza orders-<environment> para evitar colisiones entre ambientes."
  type        = string
  default     = ""
  nullable    = false

  validation {
    condition     = var.table_name == "" || can(regex("^[a-zA-Z0-9_.-]{3,255}$", var.table_name))
    error_message = "table_name debe estar vacío o tener entre 3 y 255 caracteres y usar solo letras, números, guiones, puntos o guiones bajos."
  }
}

variable "tags" {
  description = "Etiquetas adicionales para propiedad, clasificación de datos y control de costos. La composición puede combinarlas con las etiquetas comunes de proyecto y ambiente."
  type        = map(string)
  default     = {}
  nullable    = false

  validation {
    condition = (
      length(var.tags) <= 50 &&
      alltrue([
        for key, value in var.tags :
        length(trimspace(key)) > 0 && length(trimspace(value)) > 0
      ])
    )
    error_message = "tags admite hasta 50 entradas y no debe contener claves ni valores vacíos."
  }
}

variable "deletion_protection_enabled" {
  description = "Activa la protección contra eliminación de DynamoDB. Debe permanecer habilitada en ambientes persistentes; solo se recomienda desactivarla en ambientes efímeros de desarrollo."
  type        = bool
  default     = false
  nullable    = false
}

// === ARCHIVO: infra/terraform.tfvars.example ===
# Copie este archivo como terraform.tfvars para trabajar localmente:
#   cp terraform.tfvars.example terraform.tfvars
#
# El archivo contiene únicamente configuración de desarrollo. No agregue
# AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, tokens ni otros secretos:
# el provider debe autenticarse mediante la cadena estándar de credenciales
# de AWS, un perfil local no versionado o un rol de ejecución.

region  = "us-east-1"
project = "orders-api"

# El valor debe coincidir con la convención del ambiente. Para desarrollo
# se utiliza dev; en otros despliegues puede emplearse test, staging o prod.
environment = "dev"

# Un valor vacío delega el nombre al módulo, que resolverá orders-dev.
# También puede fijarse un nombre explícito, por ejemplo:
# table_name = "orders-dev-us-east-1"
table_name = ""

# Estas etiquetas se combinan con las etiquetas comunes de la composición.
# Ajuste los valores a la propiedad y al centro de costos de su organización.
tags = {
  Owner               = "backend-training"
  CostCenter          = "engineering"
  DataClassification  = "internal"
  ManagedBy           = "terraform"
}

# La tabla siempre se crea con cifrado del lado del servidor y recuperación
# a un punto en el tiempo. Esta opción controla únicamente la protección
# contra eliminación de DynamoDB. Para un ambiente efímero de desarrollo se
# permite destruirla; en ambientes persistentes debe cambiarse a true.
deletion_protection_enabled = false

// === ARCHIVO: infra/README.md ===
# Infraestructura de la tabla de órdenes

Esta composición crea y configura la tabla DynamoDB utilizada por la API de órdenes. El módulo encapsula la tabla y sus permisos, mientras que la raíz concentra las variables de entrada y las salidas necesarias para configurar la ejecución de la aplicación.

La tabla utiliza capacidad bajo demanda, una clave de partición llamada orderId de tipo string, cifrado del lado del servidor y recuperación a un punto en el tiempo. No se almacenan credenciales en el código ni se publican secretos como salidas.

## Requisitos

- Terraform 1.9 o una versión compatible con la restricción del proyecto.
- Acceso al registro de providers para descargar hashicorp/aws.
- Credenciales AWS disponibles mediante la cadena estándar del provider: variables de entorno del proceso, perfil compartido, rol de instancia o mecanismo equivalente.
- Permisos para administrar DynamoDB y los recursos IAM declarados por el módulo.

El scaffold fija el provider en us-east-1. Si cambia la variable region, actualice también providers.tf para que la región declarada y la región efectiva del provider no queden desalineadas.

## Configuración local

Desde la raíz de la composición, cree su archivo local de valores:

    cp terraform.tfvars.example terraform.tfvars

Revise al menos project, environment, table_name y deletion_protection_enabled. El archivo terraform.tfvars puede contener valores específicos del entorno y no debe versionarse si la política del equipo lo considera configuración local. Para un ambiente compartido puede utilizarse el archivo correspondiente de environments y pasarlo explícitamente con -var-file.

Cuando table_name queda vacío, el módulo resuelve el nombre como orders-<environment>. Un nombre explícito resulta útil cuando existen restricciones corporativas o cuando deben evitarse colisiones en una cuenta compartida.

## Flujo de trabajo

Inicialice el directorio y descargue el provider:

    terraform init

Aplique formato y valide la sintaxis y las referencias entre recursos, variables, módulos y salidas:

    terraform fmt -recursive
    terraform validate

Genere un plan usando los valores locales:

    terraform plan -var-file="terraform.tfvars" -out="tfplan"

Revise el plan antes de aplicarlo. Compruebe especialmente el nombre de la tabla, la clave orderId, las etiquetas, el modo de facturación y el estado de deletion_protection_enabled. Después aplique exactamente el plan revisado:

    terraform apply "tfplan"

Para ambientes compartidos se recomienda ejecutar estos comandos desde un pipeline con un rol de despliegue de privilegios acotados. El estado debe conservarse en un backend remoto con bloqueo y cifrado; no debe copiarse manualmente entre equipos.

## Salidas y configuración de la API

El módulo expone cuatro salidas que la raíz reexporta para su consumo:

- table_name: nombre físico de la tabla. Debe inyectarse en la configuración del adaptador DynamoDB, por ejemplo mediante la variable de entorno DYNAMODB_TABLE_NAME o la propiedad equivalente definida por la aplicación.
- table_arn: ARN completo de la tabla. Se utiliza para construir permisos IAM de mínimo privilegio y para integraciones de observabilidad; normalmente no es necesario para las operaciones CRUD.
- table_key_name: nombre de la clave de partición. Su valor esperado es orderId y debe coincidir con el atributo que utiliza el repositorio para localizar cada orden.
- table_id: identificador asignado por DynamoDB, útil para referencias y diagnóstico.

Ejecute terraform output para consultar los nombres públicos definidos por la raíz. Para obtener un valor apto para scripts, utilice:

    terraform output -raw <nombre_de_la_salida>

La región se configura por separado en la API mediante AWS_REGION o el mecanismo de configuración del SDK. El nombre de la tabla no debe quedar codificado en la aplicación, ya que cambia entre ambientes.

## Protección y eliminación

deletion_protection_enabled protege la tabla frente a operaciones de borrado directas de DynamoDB. No sustituye una política IAM restrictiva ni una estrategia de respaldos. En desarrollo puede permanecer en false para permitir ciclos rápidos de creación y destrucción; en ambientes persistentes debe establecerse en true.

Si necesita eliminar una tabla protegida, primero cambie el valor a false, aplique ese cambio y verifique el plan. Después ejecute la destrucción de forma controlada:

    terraform plan -var-file="terraform.tfvars"
    terraform apply -var-file="terraform.tfvars"
    terraform destroy -var-file="terraform.tfvars"

No deshabilite la protección en producción únicamente para completar una limpieza automatizada. La recuperación a un punto en el tiempo y el cifrado permanecen habilitados como parte del contrato del módulo.

// === ARCHIVO: infra/modules/orders/iam.tf ===
# Política administrada de mínimo privilegio para el repositorio de órdenes.
# El permiso se limita a operaciones sobre ítems y al ARN exacto de la tabla;
# no concede administración, escaneos, consultas ni acceso a otros recursos.
# Debe adjuntarse únicamente al rol de ejecución que consuma este módulo.

data "aws_iam_policy_document" "orders_dynamodb_crud" {
  statement {
    sid    = "OrdersTableItemCrud"
    effect = "Allow"

    actions = [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:DeleteItem",
    ]

    resources = [
      aws_dynamodb_table.orders.arn
    ]
  }
}

resource "aws_iam_policy" "orders_dynamodb_crud" {
  name        = "${var.environment}-orders-dynamodb-crud"
  path        = "/"
  description = "Permite operaciones CRUD de ítems exclusivamente sobre la tabla de órdenes del ambiente ${var.environment}."
  policy      = data.aws_iam_policy_document.orders_dynamodb_crud.json

  tags = {
    Application = "orders"
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

// === ARCHIVO: infra/main.tf ===
locals {
  project_name        = lower(trimspace(var.project))
  orders_table_name   = var.table_name != "" ? var.table_name : "${local.project_name}-${var.environment}-orders"
  default_project_tags = {
    Project     = local.project_name
    Environment = var.environment
    Component   = "orders"
    ManagedBy   = "terraform"
  }
  orders_tags = merge(local.default_project_tags, var.tags)
}

# La raíz compone el nombre y las etiquetas comunes; el módulo conserva
# encapsulados el esquema DynamoDB y la política IAM de mínimo privilegio.
module "orders" {
  source = "./modules/orders"

  table_name                  = local.orders_table_name
  environment                 = var.environment
  tags                        = local.orders_tags
  deletion_protection_enabled = var.deletion_protection_enabled
}

// === ARCHIVO: infra/outputs.tf ===
output "table_name" {
  description = "Nombre físico de la tabla de órdenes para configurar el adaptador DynamoDB de la API."
  value       = module.orders.table_name
}

output "table_arn" {
  description = "ARN de la tabla de órdenes para asociar permisos IAM al rol de ejecución de la API."
  value       = module.orders.table_arn
}

output "table_key_name" {
  description = "Clave de partición configurada en la tabla; debe coincidir con la propiedad orderId del dominio."
  value       = module.orders.table_key_name
}

output "table_id" {
  description = "Identificador asignado por DynamoDB para referencia operativa y trazabilidad del despliegue."
  value       = module.orders.table_id
}

output "orders_runtime_configuration" {
  description = "Valores no sensibles que la configuración de ejecución necesita para localizar la tabla y construir permisos."
  value = {
    table_name     = module.orders.table_name
    table_arn      = module.orders.table_arn
    partition_key  = module.orders.table_key_name
    project        = local.project_name
    environment    = var.environment
  }
}

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  dynamodb-local:
    image: "amazon/dynamodb-local:2.5.2"
    command: ["-jar","DynamoDBLocal.jar","-sharedDb","-inMemory"]
    ports:
      - "127.0.0.1:8000:8000"
    healthcheck:
      test: ["CMD-SHELL","bash -c ':> /dev/tcp/127.0.0.1/8000' || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 5s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| DynamoDB Local | `amazon/dynamodb-local:2.5.2` | 8000 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.

Tablas de DynamoDB: `orders-table` (pk `orderId`).


// === ARCHIVO: infra-local/dynamodb/create-tables.sh ===
#!/usr/bin/env bash
# Crea las tablas en DynamoDB Local (idempotente). Credenciales dummy: DynamoDB Local no valida firmas.
set -euo pipefail

export AWS_ACCESS_KEY_ID=local
export AWS_SECRET_ACCESS_KEY=local
export AWS_REGION=us-east-1
ENDPOINT="${DYNAMODB_ENDPOINT:-http://localhost:8000}"

create_table() {
  local name="$1" pk="$2" sk="${3:-}"
  if aws dynamodb describe-table --table-name "$name" --endpoint-url "$ENDPOINT" >/dev/null 2>&1; then
    echo "Tabla $name ya existe"
    return
  fi
  local attrs="AttributeName=$pk,AttributeType=S"
  local keys="AttributeName=$pk,KeyType=HASH"
  if [ -n "$sk" ]; then
    attrs="$attrs AttributeName=$sk,AttributeType=S"
    keys="$keys AttributeName=$sk,KeyType=RANGE"
  fi
  # shellcheck disable=SC2086
  aws dynamodb create-table --table-name "$name" --attribute-definitions $attrs --key-schema $keys \
    --billing-mode PAY_PER_REQUEST --endpoint-url "$ENDPOINT" >/dev/null
  echo "Tabla $name creada"
}

create_table "orders-table" "orderId"

```
