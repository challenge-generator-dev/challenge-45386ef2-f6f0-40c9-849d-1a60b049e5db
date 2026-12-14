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