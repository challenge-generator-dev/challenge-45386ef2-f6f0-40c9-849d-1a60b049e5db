# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de CRUD de órdenes en DynamoDB con API REST**.

| | |
|---|---|
| Tema | CRUD de ordenes sobre DynamoDB |
| Nivel | advanced-l2 |
| Chapter | Backend |
| Especialidad | Node |
| Stack | TypeScript 5.7 / Express 4 |
| Patron arquitectonico | Arquitectura hexagonal pragmática con dominio, casos de uso, puertos y adaptadores HTTP/DynamoDB; composición de dependencias en la raíz y API REST stateless. |
| Tiempo estimado | 12 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`
- `Express como framework (vinculante: no mezcles otro framework del mismo ecosistema)`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @aws-sdk/client-dynamodb 3.1189.0
- @aws-sdk/lib-dynamodb 3.1189.0
- @types/supertest 7.2.1
- dotenv 18.0.10
- express 4.22.3
- tsx 4.23.16
- zod 4.6.7
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración inicial y creación de órdenes**: Entorno de desarrollo configurado y API REST que permite crear órdenes en DynamoDB.
- **Fase 2 — Lectura y actualización de órdenes**: API REST que permite leer y actualizar órdenes en DynamoDB.
- **Fase 3 — Eliminación de órdenes y decisiones de diseño**: API REST que elimina órdenes en DynamoDB y documento breve de decisiones de diseño anclado a las piezas y a sus pruebas.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `app/src/application/CreateOrder.ts` — La pieza p1 (validación de entrada y caso de uso de creación, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/infrastructure/dynamodb/DynamoOrderWriter.ts` — La pieza p2 (persistencia condicional en DynamoDB y mapeo de errores del SDK, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/application/GetOrder.ts` — La pieza p3 (consulta por identificador y semántica de no encontrado, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/application/UpdateOrder.ts` — La pieza p4 (validación de cambios y reglas de transición de estado, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/infrastructure/dynamodb/DynamoOrderStore.ts` — La pieza p5 (GetItem y UpdateItem con mapeo entre items DynamoDB y dominio, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/application/DeleteOrder.ts` — La pieza p6 (caso de uso de borrado y semántica de idempotencia observable, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/infrastructure/http/OrderController.ts` — absorbida: fuga de la pieza p1
- [ ] `app/src/infrastructure/dynamodb/dynamoDbClient.ts` — absorbida: fuga de la pieza p2
- [ ] `app/src/infrastructure/dynamodb/DynamoOrderDeleter.ts` — absorbida: fuga de la pieza p2
- [ ] `app/src/domain/Order.ts` — absorbida: fuga de la pieza p4
- [ ] `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts` — absorbida: fuga de la pieza p4

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración inicial y creación de órdenes | validación de entrada y caso de uso de creación | `app/src/application/CreateOrder.ts:CreateOrder` | Un POST /orders con payload válido crea la orden y responde 201 con la orden persistida en DynamoDB.; Un payload sin ítems o con total no positivo se rechaza con 400 sin escribir en DynamoDB.; La escritura es condicional para no sobrescribir una orden existente y los fallos de DynamoDB se propagan como errores controlados. | `app/src/acceptance/f1.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración inicial y creación de órdenes | persistencia condicional en DynamoDB y mapeo de errores del SDK | `app/src/infrastructure/dynamodb/DynamoOrderWriter.ts:DynamoOrderWriter` | Un POST /orders con payload válido crea la orden y responde 201 con la orden persistida en DynamoDB.; Un payload sin ítems o con total no positivo se rechaza con 400 sin escribir en DynamoDB.; La escritura es condicional para no sobrescribir una orden existente y los fallos de DynamoDB se propagan como errores controlados. | `app/src/acceptance/f1.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Lectura y actualización de órdenes | consulta por identificador y semántica de no encontrado | `app/src/application/GetOrder.ts:GetOrder` | GET /orders/:id responde 200 con la orden existente y 404 cuando el id no existe.; PATCH /orders/:id con cambios válidos actualiza solo campos mutables y responde 200 con la orden actualizada.; Un patch vacío, una transición de estado inválida o una orden inexistente producen errores diferenciados y ningún fallo de persistencia se silencia. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Lectura y actualización de órdenes | validación de cambios y reglas de transición de estado | `app/src/application/UpdateOrder.ts:UpdateOrder` | GET /orders/:id responde 200 con la orden existente y 404 cuando el id no existe.; PATCH /orders/:id con cambios válidos actualiza solo campos mutables y responde 200 con la orden actualizada.; Un patch vacío, una transición de estado inválida o una orden inexistente producen errores diferenciados y ningún fallo de persistencia se silencia. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Lectura y actualización de órdenes | GetItem y UpdateItem con mapeo entre items DynamoDB y dominio | `app/src/infrastructure/dynamodb/DynamoOrderStore.ts:DynamoOrderStore` | GET /orders/:id responde 200 con la orden existente y 404 cuando el id no existe.; PATCH /orders/:id con cambios válidos actualiza solo campos mutables y responde 200 con la orden actualizada.; Un patch vacío, una transición de estado inválida o una orden inexistente producen errores diferenciados y ningún fallo de persistencia se silencia. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f3 — Eliminación de órdenes y decisiones de diseño | caso de uso de borrado y semántica de idempotencia observable | `app/src/application/DeleteOrder.ts:DeleteOrder` | DELETE /orders/:id responde 204 cuando elimina una orden existente y 404 cuando no existe.; El middleware de errores responde JSON consistente para 400, 404, 409, 502 y 500 sin filtrar stack traces ni detalles internos.; El documento de decisiones de diseño referencia las piezas implementadas y sus pruebas de aceptación. | `app/src/acceptance/f3.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Eliminación de órdenes y decisiones de diseño | DeleteItem condicional y traducción de ausencia de ítem | — | DELETE /orders/:id responde 204 cuando elimina una orden existente y 404 cuando no existe.; El middleware de errores responde JSON consistente para 400, 404, 409, 502 y 500 sin filtrar stack traces ni detalles internos.; El documento de decisiones de diseño referencia las piezas implementadas y sus pruebas de aceptación. | `app/src/acceptance/f3.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Eliminación de órdenes y decisiones de diseño | mapeo centralizado de errores de dominio a respuestas HTTP Express | — | DELETE /orders/:id responde 204 cuando elimina una orden existente y 404 cuando no existe.; El middleware de errores responde JSON consistente para 400, 404, 409, 502 y 500 sin filtrar stack traces ni detalles internos.; El documento de decisiones de diseño referencia las piezas implementadas y sus pruebas de aceptación. | `app/src/acceptance/f3.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Referencias colgando (2)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `app/src/app.ts` — `Response.setHeader`
      Se invoca `setHeader` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/server.ts` — `Express.listen`
      Se invoca `listen` sobre `Express`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (42)

- `app/package.json`
- `app/tsconfig.json`
- `app/src/domain/Order.ts`
- `app/src/domain/OrderPorts.ts`
- `app/src/domain/OrderErrors.ts`
- `app/src/application/CreateOrder.ts`
- `app/src/infrastructure/dynamodb/DynamoOrderWriter.ts`
- `app/src/application/GetOrder.ts`
- `app/src/application/UpdateOrder.ts`
- `app/src/infrastructure/dynamodb/DynamoOrderStore.ts`
- `app/src/application/DeleteOrder.ts`
- `app/src/acceptance/f1.test.ts`
- `app/src/acceptance/f2.test.ts`
- `app/src/acceptance/f3.test.ts`
- `app/src/infrastructure/http/orderRequestSchemas.ts`
- `app/src/infrastructure/http/OrderController.ts`
- `app/src/infrastructure/http/orderRoutes.ts`
- `app/src/config/env.ts`
- `app/src/infrastructure/dynamodb/dynamoDbClient.ts`
- `app/src/infrastructure/dynamodb/orderMapper.ts`
- `app/src/infrastructure/dynamodb/DynamoOrderDeleter.ts`
- `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts`
- `app/src/infrastructure/http/orderErrorHandler.ts`
- `app/src/main.ts`
- `app/src/compositionRoot.ts`
- `app/src/app.ts`
- `app/src/server.ts`
- `infra/versions.tf`
- `infra/providers.tf`
- `infra/modules/orders/main.tf`
- `infra/modules/orders/variables.tf`
- `infra/modules/orders/outputs.tf`
- `infra/environments/dev/terraform.tfvars`
- `infra/variables.tf`
- `infra/terraform.tfvars.example`
- `infra/README.md`
- `infra/modules/orders/iam.tf`
- `infra/main.tf`
- `infra/outputs.tf`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/dynamodb/create-tables.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `app` (presente)
- `app/src/domain` (presente)
- `app/src/application` (presente)
- `app/src/config` (presente)
- `app/src/infrastructure/dynamodb` (presente)
- `app/src/infrastructure/http` (presente)
- `infra` (presente)
- `infra/modules/orders` (presente)
- `infra/environments` (presente)

## Verificacion

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **Arquitectura hexagonal pragmática con dominio, casos de uso, puertos y adaptadores HTTP/DynamoDB; composición de dependencias en la raíz y API REST stateless.**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Backend, Especialidad Desarrollador, Tecnología Node, Advanced L2
- Brecha que el reto ataca: CRUD de ordenes en DynamoDB expuesto por una API REST (corrida e2e c1-2)
- Mision: Persistir y consultar ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
