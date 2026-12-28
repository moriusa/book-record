# Plan only. No AWS credentials, deployment ZIPs, state or real variables needed.
mock_provider "aws" {}
mock_provider "archive" {}

variables {
  environment          = "production"
  api_timeout_seconds  = 12
  resource_prefix      = "book-record-production"
  database_url         = "postgres://unused.invalid/test"
  google_client_id     = "fixture"
  google_client_secret = "fixture"
  callback_urls        = ["https://example.invalid/callback"]
  logout_urls          = ["https://example.invalid/"]
  cognito_domain       = "fixture"
  cors_origin          = "https://example.invalid"
}

run "production_cannot_use_an_unreviewed_api" {
  command         = plan
  expect_failures = [aws_lambda_function.api]
}

run "google_client_before_api" {
  command = plan
  variables {
    ios_callback_url = "jp.tsumihon.ios://oauth/callback"
    ios_client_only  = true
  }
  assert {
    condition = (
      !local.ios_api && !aws_cognito_user_pool_client.ios[0].generate_secret &&
      aws_cognito_user_pool_client.ios[0].enable_token_revocation &&
      one(aws_cognito_user_pool_client.ios[0].allowed_oauth_flows) == "code" &&
      one(aws_cognito_user_pool_client.ios[0].supported_identity_providers) == "Google" &&
      one(aws_cognito_user_pool_client.ios[0].callback_urls) == "jp.tsumihon.ios://oauth/callback"
    )
    error_message = "Google client provisioning must leave the API disconnected."
  }
  expect_failures = [aws_lambda_function.api]
}

run "reject_wrong_store_registration" {
  command = plan
  variables {
    release_store = { app_apple_id = "6852963909", group_id = "22767051" }
  }
  expect_failures = [var.release_store]
}

run "each_worker_needs_its_own_approval" {
  command = plan
  variables {
    enable_recent_books_schedule = true
    rakuten_application_id       = "fixture"
    rakuten_access_key           = "fixture"
    deletion_worker_enabled      = true
    release_digests              = { api = "unapproved" }
  }
  expect_failures = [
    aws_lambda_function.api,
    aws_lambda_function.recent_books,
    aws_lambda_function.deletion,
  ]
}

run "development_can_still_build_locally" {
  command = plan
  variables {
    environment         = "development"
    resource_prefix     = "book-record-development"
    api_timeout_seconds = 3
  }
  assert {
    condition     = length(data.archive_file.lambda) == 1 && aws_lambda_function.api.timeout == 3
    error_message = "Development should still build its own Lambda."
  }
}

run "production_cannot_create_testflight_client" {
  command = plan
  variables {
    testflight_enabled = true
  }
  expect_failures = [aws_cognito_user_pool_client.testflight]
}

run "development_testflight_has_its_own_code_client" {
  command = plan
  variables {
    environment          = "development"
    resource_prefix      = "book-record-development"
    ios_callback_url     = "jp.tsumihon.ios.dev://oauth/callback"
    testflight_enabled   = true
    app_store_secret_arn = "arn:aws:secretsmanager:ap-northeast-1:000000000000:secret:book-record-development/app-store-ABC123"
  }
  override_data {
    target = data.aws_caller_identity.store[0]
    values = { account_id = "000000000000" }
  }
  assert {
    condition = (
      one(aws_cognito_user_pool_client.testflight[0].callback_urls) == "jp.tsumihon.ios://oauth/callback" &&
      one(aws_cognito_user_pool_client.ios[0].callback_urls) == "jp.tsumihon.ios.dev://oauth/callback" &&
      !aws_cognito_user_pool_client.testflight[0].generate_secret &&
      one(aws_cognito_user_pool_client.testflight[0].allowed_oauth_flows) == "code"
    )
    error_message = "The public beta client must not replace the existing Debug client."
  }
}
