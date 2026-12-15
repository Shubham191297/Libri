
#!/bin/bash
set -euo pipefail

echo "Starting Jenkins setup..."

EBS_DEVICE="/dev/nvme1n1"
JENKINS_HOME="/var/lib/jenkins"

# 1. Wait for EBS volume
echo "Waiting for EBS volume..."

for i in {1..30}; do
    if [ -b "$EBS_DEVICE" ]; then
        break
    fi
    sleep 2
done

if [ ! -b "$EBS_DEVICE" ]; then
    echo "ERROR: EBS volume not found!"
    exit 1
fi

# 2. Format EBS only if filesystem does not exist
echo "Checking EBS filesystem..."

if ! sudo blkid "$EBS_DEVICE" >/dev/null 2>&1; then
    echo "Creating ext4 filesystem..."
    sudo mkfs.ext4 "$EBS_DEVICE"
else
    echo "Filesystem already exists. Skipping format."
fi

# 3. Configure persistent EBS mount
echo "Configuring Jenkins EBS mount..."

sudo mkdir -p "$JENKINS_HOME"

EBS_UUID=$(sudo blkid -s UUID -o value "$EBS_DEVICE")

if [ -z "$EBS_UUID" ]; then
    echo "ERROR: Could not retrieve EBS UUID!"
    exit 1
fi

if ! grep -q "$EBS_UUID" /etc/fstab; then
    echo "UUID=$EBS_UUID $JENKINS_HOME ext4 defaults,nofail 0 2" \
        | sudo tee -a /etc/fstab
fi

# Stop Jenkins before mounting if already installed
if dpkg -s jenkins >/dev/null 2>&1; then
    sudo systemctl stop jenkins || true
fi

# Mount only if not already mounted
if ! mountpoint -q "$JENKINS_HOME"; then
    sudo mount "$JENKINS_HOME"
fi

if ! mountpoint -q "$JENKINS_HOME"; then
    echo "ERROR: Jenkins EBS mount failed!"
    exit 1
fi

echo "EBS mounted successfully:"
df -h "$JENKINS_HOME"

# 4. Install Java and dependencies only if needed
echo "Checking Java installation..."

sudo apt-get update -y

if ! dpkg -s openjdk-21-jre >/dev/null 2>&1; then
    sudo apt-get install -y fontconfig openjdk-21-jre wget
else
    echo "Java 21 already installed. Skipping."
    sudo apt-get install -y fontconfig wget
fi

java -version

# 5. Configure Jenkins repository
echo "Configuring Jenkins repository..."

sudo mkdir -p /etc/apt/keyrings

if [ ! -f /etc/apt/keyrings/jenkins-keyring.asc ]; then
    sudo wget -O /etc/apt/keyrings/jenkins-keyring.asc \
        https://pkg.jenkins.io/debian-stable/jenkins.io-2026.key
fi

echo "deb [signed-by=/etc/apt/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/" \
    | sudo tee /etc/apt/sources.list.d/jenkins.list > /dev/null

# 6. Install Jenkins only if not already installed
echo "Checking Jenkins installation..."

sudo apt-get update -y

if ! dpkg -s jenkins >/dev/null 2>&1; then
    sudo apt-get install -y jenkins
else
    echo "Jenkins already installed. Skipping."
fi

# 7. Set Jenkins permissions
sudo chown -R jenkins:jenkins "$JENKINS_HOME"

# 8. Enable and start Jenkins
sudo systemctl enable jenkins
sudo systemctl start jenkins

echo "Jenkins setup completed!"

sudo systemctl status jenkins --no-pager

echo "Jenkins EBS usage:"
df -h "$JENKINS_HOME"

# 9. Display initial admin password if available
PASSWORD_FILE="$JENKINS_HOME/secrets/initialAdminPassword"

if [ -f "$PASSWORD_FILE" ]; then
    echo "Jenkins initial admin password:"
    sudo cat "$PASSWORD_FILE"
else
    echo "Jenkins is starting. Initial admin password is not available yet."
    echo "Retrieve it later using:"
    echo "sudo cat $PASSWORD_FILE"
fi