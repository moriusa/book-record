# A secret is created and rotated by the owner, outside Terraform.
# Keep its value out of provider reads, the plan, and state.
variable "app_store_secret_arn" {
  type     = string
  default  = null
  nullable = true
}

variable "release_store" {
  description = "Distribution identifiers only. A null value keeps the release store disconnected."
  type = object({
    app_apple_id      = string
    group_id          = string
    purchases_enabled = optional(bool, false)
    limits_enabled    = optional(bool, false)
  })
  default = null
  validation {
    condition = var.release_store == null ? true : (
      can(regex("^[1-9][0-9]{0,14}$", var.release_store.app_apple_id)) &&
      can(regex("^[1-9][0-9]{0,14}$", var.release_store.group_id)) &&
      var.release_store.app_apple_id != "6852816227" && var.release_store.group_id != "22767051"
    )
    error_message = "Use numeric distribution identifiers, never those of the development app."
  }
}

locals {
  store_configured = var.app_store_secret_arn != null
  distribution     = contains(["production", "validation"], var.environment)
}

data "aws_caller_identity" "store" {
  count = local.store_configured ? 1 : 0
}

# The existing role is shared with the book feed. Only the API needs this key.
resource "aws_iam_role" "study_api" {
  count = local.store_configured ? 1 : 0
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
  count = local.store_configured ? 1 : 0
  name  = "study-api"
  role  = aws_iam_role.study_api[0].id
  lifecycle {
    precondition {
      condition = (
        contains(["development", "validation", "production"], var.environment) &&
        var.resource_prefix == "book-record-${var.environment}" &&
        can(regex("^arn:aws:secretsmanager:ap-northeast-1:${data.aws_caller_identity.store[0].account_id}:secret:${var.resource_prefix}/app-store-[A-Za-z0-9]{6}$", var.app_store_secret_arn))
      )
      error_message = "Only the App Store secret for this account, region and deployment may be used."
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
