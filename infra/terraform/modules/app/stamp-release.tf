variable "stamp_release" {
  description = "After 0028, deploy the dual reader first, then v2 writes, then anniversary sync."
  type        = string
  default     = "legacy"
  nullable    = false
  validation {
    condition     = contains(["legacy", "v2", "anniversaries"], var.stamp_release)
    error_message = "stamp_release must be legacy, v2 or anniversaries."
  }
}
