data "aws_ami" "ubuntu" {
  most_recent = true

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }

  owners = ["099720109477"]
}

resource "aws_vpc" "jenkins_vpc" {
  cidr_block       = "10.0.0.0/16"
  instance_tenancy = "default"

  tags = {
    Name = "main"
  }
}

resource "aws_subnet" "jenkins_subnet" {
  vpc_id                  = aws_vpc.jenkins_vpc.id
  cidr_block              = "10.0.1.0/24"
  availability_zone       = "us-west-1a"
  map_public_ip_on_launch = true

  tags = {
    Name = "Main"
  }
}

resource "aws_internet_gateway" "jenkins_igw" {
  vpc_id = aws_vpc.jenkins_vpc.id
  depends_on = [ aws_vpc.jenkins_vpc ]

  tags = {
    Name = "Jenkins IGW"
  }
}

resource "aws_route_table" "jenkins_rt" {
  vpc_id = aws_vpc.jenkins_vpc.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.jenkins_igw.id
  }
}

resource "aws_route_table_association" "jenkins_rta" {
    subnet_id = aws_subnet.jenkins_subnet.id
    route_table_id =  aws_route_table.jenkins_rt.id
}

resource "aws_ebs_volume" "jenkins_volume" {
  availability_zone = "us-west-1a"
  size              = 40
  type              = "gp3"

  lifecycle {
    prevent_destroy = true
  }

  tags = {
    Name = "jenkins"
  }
}

resource "aws_volume_attachment" "ebs_attachment" {
  device_name = "/dev/sdf"
  volume_id   = aws_ebs_volume.jenkins_volume.id
  instance_id = aws_instance.jenkins.id

  depends_on = [aws_instance.jenkins, aws_ebs_volume.jenkins_volume]
}


resource "aws_instance" "jenkins" {
  ami                    = data.aws_ami.ubuntu.id
  instance_type          = "t3.medium"
  subnet_id              = aws_subnet.jenkins_subnet.id
  vpc_security_group_ids = [aws_security_group.jenkins_sg.id]
  key_name = aws_key_pair.jenkins_key_pair.key_name

  tags = {
    Name = "JenkinsVM"
  }

  root_block_device {
    volume_size = 30
    volume_type = "gp3"
  }

  provisioner "remote-exec" {
    inline = ["mkdir -p /home/ubuntu/scripts"]
  
    connection {
      type        = "ssh"
      user        = "ubuntu"
      host        = self.public_ip
      private_key = tls_private_key.jenkins_tls.private_key_pem
    }
  }

  provisioner "file" {
    source = "scripts/jenkins_setup.sh"
    destination = "/home/ubuntu/scripts/jenkins_setup.sh"

    connection {
      type = "ssh"
      user = "ubuntu"
      host = self.public_ip
      private_key = tls_private_key.jenkins_tls.private_key_pem
    }
  }

  provisioner "remote-exec" {
    inline = [ 
    "sudo apt-get update && sudo apt-get install dos2unix -y",
    "chmod +x /home/ubuntu/scripts/jenkins_setup.sh", 
    "dos2unix /home/ubuntu/scripts/jenkins_setup.sh",
    "/home/ubuntu/scripts/jenkins_setup.sh"
    ]

    connection {
      type = "ssh"
      host = self.public_ip
      user = "ubuntu"
      private_key = tls_private_key.jenkins_tls.private_key_pem
    }
  }

  depends_on = [aws_vpc.jenkins_vpc, aws_subnet.jenkins_subnet]
}

resource "tls_private_key" "jenkins_tls" {
  algorithm = "RSA"
  rsa_bits  = 4096
}

resource "aws_key_pair" "jenkins_key_pair" {
  key_name   = "jenkins-key"
  public_key = tls_private_key.jenkins_tls.public_key_openssh
}

resource "local_file" "libri_key_file" {
  content         = tls_private_key.jenkins_tls.private_key_pem
  filename        = "${path.module}/jenkins_keys/jenkins_key.pem"
  file_permission = "0400"
}

resource "aws_security_group" "jenkins_sg" {
  name   = "jenkins-security-group"
  vpc_id = aws_vpc.jenkins_vpc.id

  ingress {
    description = "Web http access"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "Jenkins port ingress access"
    from_port   = 8080
    to_port     = 8080
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "SSH into instance"
    from_port   = 22
    to_port     = 22
    protocol = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
