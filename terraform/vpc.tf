locals {
    public_subnet_cidrs = [for i in range(3) : cidrsubnet(var.vpc_cidr, 8, i+1)]
    private_subnet_cidrs = [for i in range(3) : cidrsubnet(var.vpc_cidr, 8, i+101)]
    availability_zones = [for suffix in var.zone_suffixes : "${var.aws_region}${suffix}"]
}

module "vpc" {
  source = "terraform-aws-modules/vpc/aws"

  name = "libri-vpc"
  cidr = "10.0.0.0/16"

  azs             = local.availability_zones
  private_subnets = local.private_subnet_cidrs
  public_subnets  = local.public_subnet_cidrs

  enable_nat_gateway = true
  enable_vpn_gateway = true

  tags = {
    Terraform = "true"
    Environment = "production"
  }
}
