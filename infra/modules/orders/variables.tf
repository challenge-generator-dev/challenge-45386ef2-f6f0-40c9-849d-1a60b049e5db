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