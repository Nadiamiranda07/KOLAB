# AWS Deployment Guide: KOLAB with Nginx Reverse Proxy & ALB

This guide outlines the step-by-step procedure to deploy the KOLAB application on AWS using **Scenario 2 (Nginx Reverse Proxy on EC2)** behind an **Application Load Balancer (ALB)** and connecting to an **Amazon RDS PostgreSQL** database.

---

## 🏗️ Architecture Design

```mermaid
graph TD
    User([User Browser]) -->|HTTP Port 80| ALB[Application Load Balancer]
    ALB -->|Round Robin| EC2_1[Web Server 1 - Port 80]
    ALB -->|Round Robin| EC2_2[Web Server 2 - Port 80]
    
    subgraph EC2 Instance 1
        EC2_1 -->|Nginx Reverse Proxy| Node_1[Express App - Port 3000]
    end

    subgraph EC2 Instance 2
        EC2_2 -->|Nginx Reverse Proxy| Node_2[Express App - Port 3000]
    end
    
    Node_1 -->|SSL| RDS[(Amazon RDS PostgreSQL)]
    Node_2 -->|SSL| RDS
```

---

## 📁 Phase 1: Database Initialization (RDS)

Before launching the web servers, make sure the RDS PostgreSQL database schema and seed data are ready.

1. **Get RDS Connection String**:
   Obtain the database Endpoint, Port (5432), Username, Password, and Database Name from your AWS Console.
2. **Run Migrations & Seeding from Local Machine**:
   Using the terminal from your local project root (`c:/laragon/www/KOLAB`), verify that your [backend/.env](file:///c:/laragon/www/KOLAB/backend/.env) contains the correct credentials:
   ```env
   DATABASE_URL=postgresql://<username>:<password>@<rds-endpoint>:5432/<database_name>
   DB_SSL=true
   ```
   Then run:
   ```bash
   cd backend
   npx sequelize-cli db:migrate
   npx sequelize-cli db:seed:all
   ```

---

## 🖥️ Phase 2: Configure Web Server 1 (EC2 Server 1)

### 1. Launch EC2 Server 1
* **AMI**: Ubuntu Server 22.04 LTS (HVM)
* **Instance Type**: `t2.micro` or `t3.micro` (free tier eligible)
* **Security Group**:
  * Allow **SSH (Port 22)** from your IP.
  * Allow **HTTP (Port 80)** from anywhere (or later restricted to ALB security group).

### 2. Connect and Install Environment
SSH into your instance:
```bash
ssh -i "your-key.pem" ubuntu@<ec2-server-1-ip>
```
Update packages and install Node.js (v20):
```bash
# Update Ubuntu package manager
sudo apt update && sudo apt upgrade -y

# Download and install Node.js v20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

### 3. Deploy the Code
Clone your repository:
```bash
git clone <your-repository-url> KOLAB
cd KOLAB
```
Install dependencies and build the frontend:
```bash
# Install all packages
npm run install:all

# Build frontend production bundle
npm run build
```

### 4. Setup Environment Variables
Create the backend configuration:
```bash
cd backend
nano .env
```
Paste the following configurations (adjust variables accordingly):
```env
PORT=3000
SERVER_ID=1
DATABASE_URL=postgresql://<db_user>:<db_password>@<rds_endpoint>:5432/<db_name>
DB_SSL=true
ALLOWED_ORIGINS=*
```
*Save and close nano (`Ctrl+O`, `Enter`, `Ctrl+X`).*

### 5. Start Backend Server with PM2
Install PM2 globally and run the Express app in the background:
```bash
sudo npm install -g pm2

# Run express app
pm2 start server.js --name "kolab-app"

# Configure PM2 to auto-start on instance reboot
pm2 startup systemd
# (Copy-paste the command output by the terminal and run it with sudo)

# Save current PM2 processes
pm2 save
```

### 6. Install and Configure Nginx
Install Nginx:
```bash
sudo apt install nginx -y
```
Configure Nginx as a reverse proxy for Port 3000. Open the default configuration file:
```bash
sudo nano /etc/nginx/sites-available/default
```
Replace the content of `server` block with the following:
```nginx
server {
    listen 80 default_server;
    listen [::]:80 default_server;

    server_name _;

    location / {
        # Redirect traffic to Node.js backend port
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```
*Save and close (`Ctrl+O`, `Enter`, `Ctrl+X`).*

Verify Nginx syntax and restart the service:
```bash
# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```
At this point, visiting `http://<ec2-server-1-ip>` in your browser should display the KOLAB homepage with a green **Server 1** badge.

---

## 💾 Phase 3: Launch Web Server 2 (via AMI Cloning)

To avoid repeating the installation process, create an image (AMI) of Server 1.

### 1. Create AMI from Server 1
1. In the AWS Console, navigate to **EC2 Instances**.
2. Right-click **Web Server 1** -> **Image and templates** -> **Create image**.
3. Name it `KOLAB-Web-Server-Base` and click **Create image**.
4. Wait for the AMI status to become **Available** in the AMI menu.

### 2. Launch Server 2 from AMI
1. Launch a new EC2 instance.
2. In the AMI selection, click **My AMIs** and select `KOLAB-Web-Server-Base`.
3. Set the Instance Type to `t2.micro` or `t3.micro`.
4. Launch the instance.

### 3. Update Server 2 Environment Identifier
SSH into EC2 Server 2:
```bash
ssh -i "your-key.pem" ubuntu@<ec2-server-2-ip>
```
Open the `.env` file:
```bash
cd KOLAB/backend
nano .env
```
Update the `SERVER_ID` to `2`:
```env
SERVER_ID=2
```
Restart the PM2 application:
```bash
pm2 restart kolab-app
```
Visiting `http://<ec2-server-2-ip>` in your browser should now display the KOLAB homepage with a blue **Server 2** badge.

---

## ⚖️ Phase 4: Target Group & Load Balancer (ALB) Setup

### 1. Create Target Group
1. Go to EC2 Dashboard -> **Target Groups** (under Load Balancing) -> **Create target group**.
2. **Target type**: `Instances`.
3. **Target group name**: `TG-KOLAB`.
4. **Protocol**: `HTTP` | **Port**: `80`.
5. **VPC**: Select the VPC containing your EC2 instances.
6. **Health checks**: 
   * Protocol: `HTTP`
   * Path: `/api/server-status` (checks the health endpoint).
7. Click **Next**.
8. **Register targets**: Select both `Web Server 1` and `Web Server 2` from the list, click **Include as pending below**, and click **Create target group**.

> [!IMPORTANT]
> **Disable Target Group Stickiness (Crucial for Demo)**
> 1. Select your target group `TG-KOLAB`.
> 2. Click the **Attributes** tab -> click **Edit**.
> 3. Verify that **Stickiness** is **Disabled** (unchecked).
> 4. Save changes.
> *If stickiness is enabled, your browser session will lock to one server, and refreshing will not toggle the Server 1/Server 2 indicator.*

### 2. Create Application Load Balancer (ALB)
1. Go to EC2 Dashboard -> **Load Balancers** -> **Create Load Balancer**.
2. Select **Application Load Balancer** -> click **Create**.
3. **Load balancer name**: `ALB-KOLAB`.
4. **Scheme**: `Internet-facing`.
5. **IP address type**: `IPv4`.
6. **Network mapping**:
   * Select your VPC.
   * Check at least two Subnets in different Availability Zones (e.g. `ap-southeast-1a` and `ap-southeast-1b`).
7. **Security groups**: Select a security group that allows inbound **HTTP Port 80** from everywhere.
8. **Listeners and routing**:
   * Protocol: `HTTP` | Port: `80`.
   * Default action: Forward to Target Group `TG-KOLAB`.
9. Click **Create load balancer**.

---

## 🧪 Phase 5: Verification of ALB Routing

1. In the EC2 Dashboard, copy the **DNS name** of your Load Balancer (e.g., `ALB-KOLAB-123456789.ap-southeast-1.elb.amazonaws.com`).
2. Open your browser and navigate to `http://<ALB-DNS-Name>`.
3. You should see the login/dashboard. Note the color of the server connection badge:
   * Emerald **🟢 Connected to: Server 1** (if routed to Server 1)
   * Indigo **🔵 Connected to: Server 2** (if routed to Server 2)
4. Refresh the page (`F5` or `Ctrl+F5`).
   * Because Stickiness is disabled, the ALB will distribute requests in a round-robin fashion. You should see the badge toggle colors dynamically on refresh!
