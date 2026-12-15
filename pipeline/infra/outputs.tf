output "jenkins_instance_id" {
  value = aws_instance.jenkins.id
}

output "jenkins_public_ip" {
    value = aws_instance.jenkins.public_ip
}

output "jenkins_public_key" {
  value = tls_private_key.jenkins_tls.private_key_pem
  sensitive = true
}