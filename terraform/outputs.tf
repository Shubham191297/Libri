output "cluster_name" {
  value       = aws_eks_cluster.libri_eks.name
  sensitive   = false
  description = "The name of the EKS cluster"
}

output "cluster_endpoint" {
  value       = aws_eks_cluster.libri_eks.endpoint
  sensitive   = false
  description = "The endpoint of the EKS cluster"
}

output "worker_node_group_arn" {
  value       = aws_eks_node_group.libri_eks_node_group.arn
  sensitive   = false
  description = "The ARN of the EKS worker node group"
}

data "aws_instances" "worker_instances" {
  filter {
    name = "tag:aws:autoscaling:groupName"
    values = [
      aws_eks_node_group.libri_eks_node_group.resources[0].autoscaling_groups[0].name
    ]
  }

  filter {
    name   = "instance-state-name"
    values = ["running"]
  }
}

output "worker_node_ips" {
  value       = data.aws_instances.worker_instances.private_ips
  description = "Private IP addresses of EKS worker nodes"
}