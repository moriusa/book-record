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

module "app" {
  source = "../../modules/app"

  # Review each artifact separately. No production deletion worker yet.
  release_digests = {
    api  = "a0771e21236c73e3bb882ee06db83f9eb833234465d777bb37b9dafd04933d40"
    feed = "d7286d075a5e6d96157de1459afb1e730aecdb5d91324f5478636b563e25b239"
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
