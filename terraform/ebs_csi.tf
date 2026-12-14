data "aws_iam_policy_document" "libri_pod_trust_policy_document" {
  statement {
    effect = "Allow"

    principals {
      type        = "Service"
      identifiers = ["pods.eks.amazonaws.com"]
    }

    actions = [
      "sts:AssumeRole",
      "sts:TagSession"
    ]
  }
}

resource "aws_iam_role" "pod_eks_trust_role" {
  name               = "eks-pod-identity-trust-role"
  assume_role_policy = data.aws_iam_policy_document.libri_pod_trust_policy_document.json
}

resource "aws_iam_role_policy_attachment" "pod_eks_ebscsi_permission_policy_attachment" {
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonEBSCSIDriverPolicy"
  role       = aws_iam_role.pod_eks_trust_role.name
}

resource "aws_eks_addon" "pod_identity_agent" {
  cluster_name = aws_eks_cluster.libri_eks.name
  addon_name   = "eks-pod-identity-agent"
}

resource "aws_eks_pod_identity_association" "pod_eks_identity_association" {
  cluster_name    = aws_eks_cluster.libri_eks.name
  namespace       = "kube-system"
  service_account = "ebs-csi-controller-sa"
  role_arn        = aws_iam_role.pod_eks_trust_role.arn
}

resource "aws_eks_addon" "ebs_csi_driver" {
  cluster_name                = aws_eks_cluster.libri_eks.name
  addon_name                  = "aws-ebs-csi-driver"
  resolve_conflicts_on_create = "OVERWRITE"

  depends_on = [
    aws_eks_addon.pod_identity_agent,
    aws_eks_pod_identity_association.pod_eks_identity_association,
    aws_eks_node_group.libri_eks_node_group,
  ]
}


#========================================= Secret store CSI driver =======================================#

resource "aws_iam_role" "pod_secret_store_csi_trust_role" {
  name               = "eks-secret-store-csi-trust-role"
  assume_role_policy = data.aws_iam_policy_document.libri_pod_trust_policy_document.json
}

resource "aws_iam_role_policy_attachment" "pod_eks_secret_store_permission_policy_attachment" {
  policy_arn = "arn:aws:iam::aws:policy/AWSSecretsManagerClientReadOnlyAccess"
  role       = aws_iam_role.pod_secret_store_csi_trust_role.name
}

resource "aws_eks_pod_identity_association" "libri_backend_identity_association" {
  cluster_name    = aws_eks_cluster.libri_eks.name
  namespace       = "libri"
  service_account = "libri-backend-sa"
  role_arn        = aws_iam_role.pod_secret_store_csi_trust_role.arn
}

resource "aws_eks_addon" "secret_store_csi_driver" {
  cluster_name                = aws_eks_cluster.libri_eks.name
  addon_name                  = "aws-secrets-store-csi-driver-provider"
  resolve_conflicts_on_create = "OVERWRITE"

  configuration_values = jsonencode({
    "secrets-store-csi-driver" = {
      syncSecret = {
        enabled = true
      }
    }
  })

  depends_on = [
    aws_eks_addon.pod_identity_agent,
    aws_eks_pod_identity_association.libri_backend_identity_association,
    aws_eks_node_group.libri_eks_node_group,
  ]
}