# Implementación de CRUD de órdenes en DynamoDB con API REST

El sistema debe permitir la creación, lectura, actualización y eliminación de órdenes en una tabla DynamoDB, expuesta a través de una API REST. Las órdenes tienen un identificador único, un estado, una fecha de creación y una lista de productos con sus cantidades. El sistema debe manejar errores de validación y casos borde del dominio, como órdenes con productos duplicados o cantidades negativas.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | CRUD de ordenes sobre DynamoDB |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 12 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm · Terraform 1.5+.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración inicial y creación de órdenes

**Objetivo:** Configurar el entorno de desarrollo y permitir la creación de nuevas órdenes.

**Tiempo estimado:** 4 horas

**Instrucciones:**

- Configura el entorno de desarrollo con Terraform para desplegar la infraestructura necesaria.
- Implementa la funcionalidad para crear nuevas órdenes en DynamoDB a través de la API REST.
- Asegúrate de que la API valide los datos de entrada y maneje los errores de forma adecuada.

**Entregable:** Entorno de desarrollo configurado y API REST que permite crear órdenes en DynamoDB.

<details>
<summary>Pistas de conocimiento</summary>

- Recuerda validar los datos de entrada para evitar órdenes inválidas.
- Utiliza Terraform para automatizar la configuración de la infraestructura.

</details>

### Fase 2: Lectura y actualización de órdenes

**Objetivo:** Implementar la funcionalidad para leer y actualizar órdenes existentes.

**Tiempo estimado:** 4 horas

**Instrucciones:**

- Implementa la funcionalidad para leer una orden existente por su identificador único.
- Agrega la funcionalidad para actualizar los datos de una orden existente.
- Maneja los casos borde del dominio, como órdenes con productos duplicados o cantidades negativas.

**Entregable:** API REST que permite leer y actualizar órdenes en DynamoDB.

<details>
<summary>Pistas de conocimiento</summary>

- Recuerda manejar los casos borde del dominio para asegurar la consistencia de los datos.
- Utiliza los métodos adecuados de DynamoDB para leer y actualizar órdenes.

</details>

### Fase 3: Eliminación de órdenes y decisiones de diseño

**Objetivo:** Implementar la funcionalidad para eliminar órdenes y tomar decisiones de diseño.

**Tiempo estimado:** 4 horas

**Instrucciones:**

- Documenta la decisión de usar escrituras condicionales y puertos por operación, citando las piezas de creación, lectura, actualización y borrado.
- Documenta el contrato de errores de la API y cómo el middleware de errores traduce ValidationError, OrderNotFoundError, DuplicateOrderError y PersistenceError.
- Incluye en el documento la evidencia de las pruebas de aceptación de borrado y mapeo de errores; no agregues fases ni cambies su orden.

**Entregable:** API REST que elimina órdenes en DynamoDB y documento breve de decisiones de diseño anclado a las piezas y a sus pruebas.

<details>
<summary>Pistas de conocimiento</summary>

- Considera las implicaciones de eliminar una orden en otros componentes del sistema.
- Documenta tus decisiones de diseño y justifica tus elecciones.

</details>

## Dimensiones Evaluadas

- **queEs**: En fase 1, ¿qué es una orden y cómo se representa en el sistema?
- **paraQueSirve**: En fase 2, ¿para qué sirve la funcionalidad de actualización de órdenes y cómo se integra en el flujo del sistema?
- **comoSeUsa**: En fase 1, ¿cómo se usa la API REST para crear una nueva orden?
- **erroresComunes**: En fase 2, ¿cuáles son los errores comunes al actualizar una orden y cómo los maneja el sistema?
- **queDecisionesImplica**: En fase 3, ¿qué decisiones de diseño implica la eliminación de una orden y cómo las documentas?

## Criterios de Evaluacion

- Configuración correcta del entorno de desarrollo con Terraform.
- Implementación de la funcionalidad para crear órdenes en DynamoDB a través de la API REST.
- Implementación de la funcionalidad para leer y actualizar órdenes en DynamoDB a través de la API REST.
- Manejo adecuado de los casos borde del dominio al crear, leer, actualizar y eliminar órdenes.
- Documentación clara y justificada de las decisiones de diseño tomadas durante el proceso.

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

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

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

## Verificacion

Ejecuta este comando; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar codigo:

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
