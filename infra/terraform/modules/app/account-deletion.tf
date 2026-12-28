# Provision, schedule and accept requests separately. The shared API/feed
# role must never receive Cognito user administration permissions.
variable "deletion_worker_enabled" {
  type    = bool
  default = false
}

variable "deletion_schedule_enabled" {
  description = "Run the deletion worker after the manual smoke test."
  type        = bool
  default     = false
}

variable "account_deletion_enabled" {
  type    = bool
  default = false
}

variable "deletion_alarm_topic_arn" {
  description = "An existing SNS topic with a confirmed operator subscription."
  type        = string
  default     = null
  validation {
    condition     = var.deletion_alarm_topic_arn == null || can(regex("^arn:aws:sns:ap-northeast-1:[0-9]{12}:[a-zA-Z0-9_-]+$", var.deletion_alarm_topic_arn))
    error_message = "Use a standard SNS topic in the deployment region."
  }
}

locals {
  deletion_name = "${var.resource_prefix}-account-deletion"
}

resource "aws_iam_role" "deletion" {
  count = var.deletion_worker_enabled ? 1 : 0
  name  = local.deletion_name
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRole"
      Principal = { Service = "lambda.amazonaws.com" }
    }]
  })
}

resource "aws_cloudwatch_log_group" "deletion" {
  count             = var.deletion_worker_enabled ? 1 : 0
  name              = "/aws/lambda/${local.deletion_name}"
  retention_in_days = 14
}

resource "aws_iam_role_policy" "deletion" {
  count = var.deletion_worker_enabled ? 1 : 0
  role  = aws_iam_role.deletion[0].id
  name  = "delete-pool-user"
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = ["cognito-idp:AdminGetUser", "cognito-idp:AdminUserGlobalSignOut", "cognito-idp:AdminDeleteUser"]
        Resource = aws_cognito_user_pool.main.arn
      },
      {
        Effect   = "Allow"
        Action   = ["logs:CreateLogStream", "logs:PutLogEvents"]
        Resource = "${aws_cloudwatch_log_group.deletion[0].arn}:*"
      }
    ]
  })
}

resource "aws_lambda_function" "deletion" {
  count            = var.deletion_worker_enabled ? 1 : 0
  function_name    = local.deletion_name
  role             = aws_iam_role.deletion[0].arn
  runtime          = "nodejs22.x"
  handler          = "lambda.retryDeletions"
  timeout          = 90
  filename         = local.packages.deletion.filename
  source_code_hash = local.packages.deletion.hash
  lifecycle {
    precondition {
      condition     = local.packages.deletion.approved
      error_message = "Missing or unapproved production deletion worker ZIP."
    }
  }
  environment {
    variables = {
      DATABASE_URL         = var.database_url
      COGNITO_USER_POOL_ID = aws_cognito_user_pool.main.id
    }
  }
  depends_on = [aws_iam_role_policy.deletion]
}

resource "aws_cloudwatch_event_rule" "deletion" {
  count = var.deletion_worker_enabled ? 1 : 0
  name  = local.deletion_name
  # Let the database suspend between checks. Access is blocked at intake.
  schedule_expression = "cron(10,40 * * * ? *)"
  state               = var.deletion_schedule_enabled ? "ENABLED" : "DISABLED"
}

resource "aws_lambda_permission" "deletion" {
  count         = var.deletion_worker_enabled ? 1 : 0
  statement_id  = "ScheduledDeletion"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.deletion[0].function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.deletion[0].arn
}

resource "aws_cloudwatch_event_target" "deletion" {
  count      = var.deletion_worker_enabled ? 1 : 0
  rule       = aws_cloudwatch_event_rule.deletion[0].name
  arn        = aws_lambda_function.deletion[0].arn
  depends_on = [aws_lambda_permission.deletion]
}

resource "aws_cloudwatch_metric_alarm" "deletion" {
  count             = var.deletion_worker_enabled ? 1 : 0
  alarm_name        = local.deletion_name
  alarm_description = "Inspect account deletion queue and worker availability"
  namespace         = "AWS/Lambda"
  metric_name       = "Errors"
  dimensions        = { FunctionName = aws_lambda_function.deletion[0].function_name }
  # Leave time for a scheduled invocation and metric delivery before flagging missing data.
  period              = 3600
  evaluation_periods  = 1
  statistic           = "Sum"
  threshold           = 1
  alarm_actions       = var.deletion_alarm_topic_arn == null ? [] : [var.deletion_alarm_topic_arn]
  comparison_operator = "GreaterThanOrEqualToThreshold"
  # A paused worker has no regular samples. Real invocation errors still count.
  treat_missing_data = var.deletion_schedule_enabled ? "breaching" : "notBreaching"
}
