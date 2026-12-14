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