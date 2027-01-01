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

variable "callback_urls" {
  type = list(string)
}

variable "logout_urls" {
  type = list(string)
}

variable "cors_origin" {
  type = string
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

variable "ios_release" {
  description = "Enable API only after schema and package verification. Enable Apple only after deletion and revocation tests."
  type = object({
    api              = optional(bool, true)
    worker           = optional(bool, true)
    alarm_topic_arn  = optional(string)
    schedule         = optional(bool, false)
    deletion         = optional(bool, false)
    apple            = optional(bool, false)
    store_secret_arn = optional(string)
    purchases        = optional(bool, false)
    limits           = optional(bool, false)
  })
  default = {}
  validation {
    condition = (
      (!var.ios_release.schedule || (var.ios_release.worker && var.ios_release.api)) &&
      (!var.ios_release.deletion || var.ios_release.schedule) &&
      (!var.ios_release.apple || var.ios_release.deletion) &&
      (var.ios_release.store_secret_arn == null || var.ios_release.api) &&
      (!(var.ios_release.purchases || var.ios_release.limits) || var.ios_release.store_secret_arn != null)
    )
    error_message = "Stage the API, worker, schedule and deletion before Apple. Store flags require a configured store."
  }
}

variable "stamp_release" {
  type    = string
  default = "legacy"
}

module "app" {
  source = "../../modules/app"

  ios_callback_url          = "jp.tsumihon.ios://oauth/callback"
  ios_client_only           = !var.ios_release.api
  ios_apple_enabled         = var.ios_release.apple
  deletion_worker_enabled   = var.ios_release.worker
  deletion_alarm_topic_arn  = var.ios_release.alarm_topic_arn
  deletion_schedule_enabled = var.ios_release.schedule
  account_deletion_enabled  = var.ios_release.deletion
  stamp_release             = var.stamp_release
  app_store_secret_arn      = var.ios_release.store_secret_arn
  release_store = var.ios_release.store_secret_arn == null ? null : {
    app_apple_id      = "6852963909"
    group_id          = "22769109"
    purchases_enabled = var.ios_release.purchases
    limits_enabled    = var.ios_release.limits
  }

  # Keep the verified Web-only archive available during the release.
  release_digests = {
    api      = var.ios_release.api ? "f20d3ce51675f38fb205a74d677b1ac13e82146b164415329f3817063955f699" : "a0771e21236c73e3bb882ee06db83f9eb833234465d777bb37b9dafd04933d40"
    deletion = "f20d3ce51675f38fb205a74d677b1ac13e82146b164415329f3817063955f699"
    feed     = "d7286d075a5e6d96157de1459afb1e730aecdb5d91324f5478636b563e25b239"
  }

  enable_recent_books_schedule = var.enable_recent_books_schedule
  rakuten_application_id       = var.rakuten_application_id
  rakuten_access_key           = var.rakuten_access_key

  environment          = "production"
  api_timeout_seconds  = 12
  resource_prefix      = "book-record-production"
  cognito_domain       = "book-record-production-auth"
  database_url         = var.database_url
  google_client_id     = var.google_client_id
  google_client_secret = var.google_client_secret
  callback_urls        = var.callback_urls
  logout_urls          = var.logout_urls
  cors_origin          = var.cors_origin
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
