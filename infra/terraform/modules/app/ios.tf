# Configure the private-key-bearing IdP only in Cognito, outside Terraform state.
variable "ios_apple_enabled" {
  type    = bool
  default = false
}

variable "allow_ios_apple_test_without_deletion" {
  description = "Allow Apple sign-in testing only on the development iOS client before deletion is ready."
  type        = bool
  default     = false
}

variable "ios_client_only" {
  description = "Provision the Google client before the API and database cutover."
  type        = bool
  default     = false
}

locals {
  ios_api = var.ios_callback_url != null && !var.ios_client_only
}

variable "ios_callback_url" {
  description = "Enable the iOS OAuth client only in environments that supply a redirect URI."
  type        = string
  default     = null
}

resource "aws_cognito_user_pool_client" "ios" {
  count        = var.ios_callback_url == null ? 0 : 1
  name         = "${var.resource_prefix}-ios"
  user_pool_id = aws_cognito_user_pool.main.id

  lifecycle {
    precondition {
      condition     = !var.ios_client_only || !var.ios_apple_enabled
      error_message = "Apple login requires iOS API support."
    }
    precondition {
      condition     = !local.distribution || var.ios_callback_url == "jp.tsumihon.ios://oauth/callback"
      error_message = "Release clients must use the distribution callback URI."
    }
    precondition {
      condition = !var.ios_apple_enabled || var.account_deletion_enabled || (
        var.allow_ios_apple_test_without_deletion &&
        var.environment == "development" &&
        var.resource_prefix == "book-record-development" &&
        var.ios_callback_url == "jp.tsumihon.ios.dev://oauth/callback"
      )
      error_message = "Require functioning deletion and Apple revocation arrangements before Apple login."
    }
  }

  generate_secret         = false
  enable_token_revocation = true
  explicit_auth_flows     = ["ALLOW_REFRESH_TOKEN_AUTH"]

  allowed_oauth_flows_user_pool_client = true
  allowed_oauth_flows                  = ["code"]
  allowed_oauth_scopes                 = ["openid", "email", "profile"]
  supported_identity_providers         = concat([aws_cognito_identity_provider.google.provider_name], var.ios_apple_enabled ? ["SignInWithApple"] : [])
  callback_urls                        = [var.ios_callback_url]
}

output "cognito_ios_client_id" {
  value = one(aws_cognito_user_pool_client.ios[*].id)
}

variable "testflight_enabled" {
  description = "Separate public client for the distribution app in the development pool."
  type        = bool
  default     = false
}

variable "testflight_purchases_enabled" {
  type    = bool
  default = false
}

resource "aws_cognito_user_pool_client" "testflight" {
  count        = var.testflight_enabled ? 1 : 0
  name         = "${var.resource_prefix}-testflight"
  user_pool_id = aws_cognito_user_pool.main.id

  lifecycle {
    precondition {
      condition = (
        var.environment == "development" && var.resource_prefix == "book-record-development" &&
        local.ios_api && var.ios_callback_url == "jp.tsumihon.ios.dev://oauth/callback" &&
        local.store_configured && (!var.ios_apple_enabled || var.account_deletion_enabled)
      )
      error_message = "TestFlight requires the development API, Sandbox and deletion support for Apple."
    }
  }

  generate_secret                      = false
  enable_token_revocation              = true
  explicit_auth_flows                  = ["ALLOW_REFRESH_TOKEN_AUTH"]
  allowed_oauth_flows_user_pool_client = true
  allowed_oauth_flows                  = ["code"]
  allowed_oauth_scopes                 = ["openid", "email", "profile"]
  supported_identity_providers         = concat([aws_cognito_identity_provider.google.provider_name], var.ios_apple_enabled ? ["SignInWithApple"] : [])
  callback_urls                        = ["jp.tsumihon.ios://oauth/callback"]
}

output "testflight_client_id" {
  value = one(aws_cognito_user_pool_client.testflight[*].id)
}
