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