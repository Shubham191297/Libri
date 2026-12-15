terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }

  backend "s3" {
    bucket         = "libri-terraform-state-bucket"
    key            = "jenkins/infra/terraform.tfstate"
    region         = "us-west-1"
    dynamodb_table = "libri-terraform-locks"
    encrypt        = true
  }
}

provider "aws" {
  region = "us-west-1"
}