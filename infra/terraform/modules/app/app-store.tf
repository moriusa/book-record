# A secret is created and rotated by the owner, outside Terraform.
# Keep its value out of provider reads, the plan, and state.
variable "app_store_secret_arn" {
  type     = string
  default  = null
  nullable = true
}

locals {
  sandbox_store = var.environment == "development" && var.app_store_secret_arn != null
}

data "aws_caller_identity" "store" {
  count = local.sandbox_store ? 1 : 0
}

# The existing role is shared with the book feed. Only the API needs this key.
resource "aws_iam_role" "study_api" {
  count = local.sandbox_store ? 1 : 0
  name  = "${var.resource_prefix}-study-api"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRole"
      Principal = { Service = "lambda.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy" "study_api" {
  count = local.sandbox_store ? 1 : 0
  name  = "study-api"
  role  = aws_iam_role.study_api[0].id
  lifecycle {
    precondition {
      condition     = var.resource_prefix == "book-record-development" && can(regex("^arn:aws:secretsmanager:ap-northeast-1:${data.aws_caller_identity.store[0].account_id}:secret:book-record-development/app-store-[A-Za-z0-9]{6}$", var.app_store_secret_arn))
      error_message = "Only the development App Store secret in this account may be used."
    }
  }
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = "secretsmanager:GetSecretValue"
        Resource = var.app_store_secret_arn
      },
      {
        Effect   = "Allow"
        Action   = ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"]
        Resource = ["arn:aws:logs:ap-northeast-1:${data.aws_caller_identity.store[0].account_id}:log-group:/aws/lambda/${var.resource_prefix}-api", "arn:aws:logs:ap-northeast-1:${data.aws_caller_identity.store[0].account_id}:log-group:/aws/lambda/${var.resource_prefix}-api:*"]
      }
    ]
  })
}
