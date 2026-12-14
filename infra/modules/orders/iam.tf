# Política administrada de mínimo privilegio para el repositorio de órdenes.
# El permiso se limita a operaciones sobre ítems y al ARN exacto de la tabla;
# no concede administración, escaneos, consultas ni acceso a otros recursos.
# Debe adjuntarse únicamente al rol de ejecución que consuma este módulo.

data "aws_iam_policy_document" "orders_dynamodb_crud" {
  statement {
    sid    = "OrdersTableItemCrud"
    effect = "Allow"

    actions = [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:DeleteItem",
    ]

    resources = [
      aws_dynamodb_table.orders.arn
    ]
  }
}

resource "aws_iam_policy" "orders_dynamodb_crud" {
  name        = "${var.environment}-orders-dynamodb-crud"
  path        = "/"
  description = "Permite operaciones CRUD de ítems exclusivamente sobre la tabla de órdenes del ambiente ${var.environment}."
  policy      = data.aws_iam_policy_document.orders_dynamodb_crud.json

  tags = {
    Application = "orders"
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}