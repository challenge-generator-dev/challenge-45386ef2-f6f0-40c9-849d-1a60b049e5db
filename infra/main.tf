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