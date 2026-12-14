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