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