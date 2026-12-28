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

data "aws_caller_identity" "scheduler" {}

resource "aws_lambda_function" "recent_books" {
  count         = var.enable_recent_books_schedule ? 1 : 0
  function_name = "${var.resource_prefix}-recent-books"
  role          = aws_iam_role.lambda.arn
  runtime       = "nodejs22.x"
  handler       = "lambda.refreshRecentBookFeed"
  timeout       = 120

  filename         = local.packages.feed.filename
  source_code_hash = local.packages.feed.hash

  environment {
    variables = {
      DATABASE_URL           = var.database_url
      RAKUTEN_APPLICATION_ID = var.rakuten_application_id
      RAKUTEN_ACCESS_KEY     = var.rakuten_access_key
    }
  }

  lifecycle {
    precondition {
      condition     = local.packages.feed.approved
      error_message = "Missing or unapproved production feed ZIP."
    }
    precondition {
      condition     = var.rakuten_application_id != "" && var.rakuten_access_key != ""
      error_message = "Rakuten credentials are required when the recent books schedule is enabled."
    }
  }
}

resource "aws_scheduler_schedule_group" "recent_books" {
  count = var.enable_recent_books_schedule ? 1 : 0
  name  = "${var.resource_prefix}-recent-books"
}

resource "aws_iam_role" "recent_books_scheduler" {
  count = var.enable_recent_books_schedule ? 1 : 0
  name  = "${var.resource_prefix}-recent-books-scheduler"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "scheduler.amazonaws.com" }
      Action    = "sts:AssumeRole"
      Condition = {
        StringEquals = { "aws:SourceAccount" = data.aws_caller_identity.scheduler.account_id }
        ArnEquals    = { "aws:SourceArn" = aws_scheduler_schedule_group.recent_books[0].arn }
      }
    }]
  })
}

resource "aws_iam_role_policy" "recent_books_scheduler" {
  count = var.enable_recent_books_schedule ? 1 : 0
  role  = aws_iam_role.recent_books_scheduler[0].id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "lambda:InvokeFunction"
      Resource = aws_lambda_function.recent_books[0].arn
    }]
  })
}

resource "aws_scheduler_schedule" "recent_books" {
  count                        = var.enable_recent_books_schedule ? 1 : 0
  name                         = "refresh"
  group_name                   = aws_scheduler_schedule_group.recent_books[0].name
  schedule_expression          = "cron(0 6 * * ? *)"
  schedule_expression_timezone = "Asia/Tokyo"

  flexible_time_window {
    mode = "OFF"
  }

  target {
    arn      = aws_lambda_function.recent_books[0].arn
    role_arn = aws_iam_role.recent_books_scheduler[0].arn
    input    = jsonencode({})
    retry_policy {
      maximum_event_age_in_seconds = 3600
      maximum_retry_attempts       = 2
    }
  }

  depends_on = [aws_iam_role_policy.recent_books_scheduler]
}

resource "aws_scheduler_schedule" "recent_books_genres" {
  for_each = var.enable_recent_books_schedule ? {
    fiction        = { genre = "fiction", minute = 5, hour = 6, fill = false }
    manga          = { genre = "manga", minute = 10, hour = 6, fill = false }
    practical      = { genre = "practical", minute = 15, hour = 6, fill = false }
    fill-all       = { genre = "all", minute = 0, hour = 12, fill = true }
    fill-fiction   = { genre = "fiction", minute = 5, hour = 12, fill = true }
    fill-manga     = { genre = "manga", minute = 10, hour = 12, fill = true }
    fill-practical = { genre = "practical", minute = 15, hour = 12, fill = true }
    supplement     = { genre = "all", minute = 30, hour = 12, fill = false }
  } : {}

  name                         = "refresh-${each.key}"
  group_name                   = aws_scheduler_schedule_group.recent_books[0].name
  schedule_expression          = "cron(${each.value.minute} ${each.value.hour} * * ? *)"
  schedule_expression_timezone = "Asia/Tokyo"

  flexible_time_window {
    mode = "OFF"
  }

  target {
    arn      = aws_lambda_function.recent_books[0].arn
    role_arn = aws_iam_role.recent_books_scheduler[0].arn
    input    = each.key == "supplement" ? jsonencode({ supplement = true }) : jsonencode({ genre = each.value.genre, fill = each.value.fill })
    retry_policy {
      maximum_event_age_in_seconds = 3600
      maximum_retry_attempts       = 2
    }
  }

  depends_on = [aws_iam_role_policy.recent_books_scheduler]
}
