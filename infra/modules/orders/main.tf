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