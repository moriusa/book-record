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
