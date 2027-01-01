resource "aws_iam_role" "lambda" {
  name = "${var.resource_prefix}-lambda-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "lambda_basic_execution" {
  role       = aws_iam_role.lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

data "archive_file" "lambda" {
  count       = var.environment == "production" ? 0 : 1
  type        = "zip"
  source_file = "${path.module}/../../../../apps/api/dist/lambda.js"
  output_path = "${path.root}/lambda.zip"
}

# Production only reads reviewed ZIPs. A plan must not overwrite the live feed
# package or pick up a development build from apps/api/dist.
variable "release_digests" {
  type    = map(string)
  default = {}
}

locals {
  packages = {
    for name, file in {
      api      = local.ios_api ? "${path.root}/api/mobile/lambda.zip" : "${path.root}/api/lambda.zip"
      feed     = "${path.root}/lambda.zip"
      deletion = "${path.root}/deletion/lambda.zip"
      } : name => var.environment == "production" ? {
      filename = file
      hash     = try(filebase64sha256(file), null)
      approved = try(filesha256(file) == var.release_digests[name], false)
      } : {
      filename = data.archive_file.lambda[0].output_path
      hash     = data.archive_file.lambda[0].output_base64sha256
      approved = true
    }
  }
}

variable "api_timeout_seconds" {
  type    = number
  default = 3
}

resource "aws_lambda_function" "api" {
  function_name = "${var.resource_prefix}-api"
  role          = local.store_configured ? aws_iam_role.study_api[0].arn : aws_iam_role.lambda.arn
  depends_on    = [aws_iam_role_policy.study_api]
  runtime       = "nodejs22.x"
  handler       = "lambda.handler"
  timeout       = var.api_timeout_seconds

  filename         = local.packages.api.filename
  source_code_hash = local.packages.api.hash

  lifecycle {
    precondition {
      condition = local.distribution ? (
        local.store_configured == (var.release_store != null) &&
        (!local.store_configured || (local.ios_api && var.ios_callback_url == "jp.tsumihon.ios://oauth/callback"))
      ) : var.release_store == null
      error_message = "Distribution store setup requires the release iOS client, identifiers and a matching secret together."
    }
    precondition {
      condition     = !local.distribution || !local.ios_api || (var.rakuten_application_id != "" && var.rakuten_access_key != "")
      error_message = "Enable distribution search only with both server-side Rakuten settings."
    }
    precondition {
      condition     = local.packages.api.approved
      error_message = "Missing or unapproved production API ZIP. Check the authorization fix and schema compatibility."
    }
    precondition {
      condition     = !var.account_deletion_enabled || (var.deletion_worker_enabled && var.deletion_schedule_enabled)
      error_message = "Provision and schedule the dedicated deletion worker before accepting requests."
    }
  }

  environment {
    variables = merge(
      {
        DATABASE_URL         = var.database_url
        COGNITO_USER_POOL_ID = aws_cognito_user_pool.main.id
        COGNITO_CLIENT_ID    = aws_cognito_user_pool_client.web.id
        COGNITO_DOMAIN       = "https://${aws_cognito_user_pool_domain.main.domain}.auth.ap-northeast-1.amazoncognito.com"
        CORS_ORIGIN          = var.cors_origin
      },
      var.account_deletion_enabled ? { ACCOUNT_DELETION_ENABLED = "true" } : {},
      var.stamp_release == "legacy" ? {} : { STAMP_RELEASE = var.stamp_release },
      local.store_configured ? {
        APP_STORE_ENABLED     = "true"
        APP_STORE_ENVIRONMENT = var.environment == "production" ? "Production" : "Sandbox"
        APP_STORE_SECRET_ARN  = var.app_store_secret_arn
      } : {},
      var.release_store == null ? {} : {
        APP_STORE_APPLE_ID          = var.release_store.app_apple_id
        APP_STORE_GROUP_ID          = var.release_store.group_id
        APP_STORE_PURCHASES_ENABLED = tostring(var.release_store.purchases_enabled)
        STUDY_LIST_LIMITS_ENABLED   = tostring(var.release_store.limits_enabled)
      },
      !local.ios_api ? {} : {
        COGNITO_IOS_CLIENT_ID = aws_cognito_user_pool_client.ios[0].id
      },
      var.testflight_enabled ? {
        COGNITO_TESTFLIGHT_CLIENT_ID = aws_cognito_user_pool_client.testflight[0].id
        TESTFLIGHT_PURCHASES_ENABLED = tostring(var.testflight_purchases_enabled)
      } : {},
      var.environment == "development" ? {
        # Notifications target the development primary App ID, separate from OAuth.
        APPLE_NOTIFICATION_AUDIENCE = "jp.tsumihon.ios.dev"
        LIST_DESIGN_ENABLED         = local.store_configured ? "false" : "true"
      } : {},
      local.distribution && local.ios_api ? {
        APPLE_NOTIFICATION_AUDIENCE = "jp.tsumihon.ios"
      } : {},
      var.environment == "development" || (local.distribution && local.ios_api) ? {
        RAKUTEN_APPLICATION_ID = var.rakuten_application_id
        RAKUTEN_ACCESS_KEY     = var.rakuten_access_key
      } : {}
    )
  }
}

resource "aws_lambda_permission" "api_gateway" {
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.api.execution_arn}/*/*"
}
