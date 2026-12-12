variable aws_region {
  description = "The AWS region to deploy resources in"
  type        = string
  default     = "us-west-1"
}

variable vpc_cidr {
  description = "The CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable zone_suffixes {
  description = "The suffix for the availability zones"
  type        = list(string)
  default     = ["a", "c"]
}

variable cluster_name {
  description = "The name of the EKS cluster"
  type        = string
  default     = "libri-eks-cluster"
}

variable node_instance_type {
  description = "The instance type for the nodes"
  type        = string
  default     = "t3.medium"
}