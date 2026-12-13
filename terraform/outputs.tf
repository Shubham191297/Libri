output "cluster_name" {
  value       = aws_eks_cluster.libri_eks.name
  sensitive   = true
  description = "The name of the EKS cluster"
}

output "cluster_endpoint" {
  value       = aws_eks_cluster.libri_eks.endpoint
  sensitive   = true
  description = "The endpoint of the EKS cluster"
}

output "worker_node_group_arn" {
  value       = aws_eks_node_group.libri_eks_node_group.arn
  sensitive   = true
  description = "The ARN of the EKS worker node group"
}

output "worker_node_ips" {
  value       = aws_eks_node_group.libri_eks_node_group.resources[0].instances[*].private_ip
  sensitive   = true
  description = "The private IP addresses of the EKS worker nodes"
}