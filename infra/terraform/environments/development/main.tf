terraform {
  required_version = ">= 1.9.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.7"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

variable "aws_region" {
  type    = string
  default = "ap-northeast-1"
}

variable "database_url" {
  type      = string
  sensitive = true
}

variable "google_client_id" {
  type = string
}

variable "google_client_secret" {
  type      = string
  sensitive = true
}

variable "enable_recent_books_schedule" {
  type    = bool
  default = false
}

variable "rakuten_application_id" {
  type      = string
  sensitive = true
  default   = ""
}

variable "rakuten_access_key" {
  type      = string
  sensitive = true
  default   = ""
}

variable "deletion_worker_enabled" {
  description = "Keep the dedicated worker provisioned independently of its schedule."
  type        = bool
  default     = true
}

variable "deletion_schedule_enabled" {
  type    = bool
  default = true
}

variable "account_deletion_enabled" {
  description = "Accept new deletion requests for eligible development users while the worker is scheduled."
  type        = bool
  default     = true
}

variable "app_store_secret_arn" {
  description = "Only set the existing Sandbox secret ARN once products and credentials are ready. Never provide key material."
  type        = string
  default     = null
  validation {
    condition     = var.app_store_secret_arn == null || can(regex("^arn:aws:secretsmanager:ap-northeast-1:[0-9]{12}:secret:book-record-development/app-store-[A-Za-z0-9]{6}$", var.app_store_secret_arn))
    error_message = "Provide an ARN of the development purchase secret."
  }
}

variable "ios_apple_enabled" {
  type    = bool
  default = true
}

variable "testflight_purchases_enabled" {
  type    = bool
  default = false
}

variable "stamp_release" {
  type    = string
  default = "anniversaries"
}

module "app" {
  source = "../../modules/app"

  # Keep the existing development login available if intake is paused during testing.
  allow_ios_apple_test_without_deletion = !var.account_deletion_enabled

  testflight_enabled           = var.app_store_secret_arn != null
  testflight_purchases_enabled = var.testflight_purchases_enabled
  deletion_worker_enabled      = var.deletion_worker_enabled
  app_store_secret_arn         = var.app_store_secret_arn
  deletion_schedule_enabled    = var.deletion_schedule_enabled
  account_deletion_enabled     = var.account_deletion_enabled
  stamp_release                = var.stamp_release
  ios_apple_enabled            = var.ios_apple_enabled
  enable_recent_books_schedule = var.enable_recent_books_schedule
  rakuten_application_id       = var.rakuten_application_id
  rakuten_access_key           = var.rakuten_access_key

  environment          = "development"
  api_timeout_seconds  = 12
  resource_prefix      = "book-record-development"
  cognito_domain       = "book-record-development-auth"
  database_url         = var.database_url
  google_client_id     = var.google_client_id
  google_client_secret = var.google_client_secret
  callback_urls        = ["http://localhost:3000"]
  ios_callback_url     = "jp.tsumihon.ios.dev://oauth/callback"
  logout_urls          = ["http://localhost:3000"]
  cors_origin          = "http://localhost:3000"
}

output "api_url" {
  value = module.app.api_url
}

output "cognito_user_pool_id" {
  value = module.app.cognito_user_pool_id
}

output "cognito_client_id" {
  value = module.app.cognito_client_id
}

output "cognito_ios_client_id" {
  value = module.app.cognito_ios_client_id
}

output "testflight_client_id" {
  value = module.app.testflight_client_id
}
