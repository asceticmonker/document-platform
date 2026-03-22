#!/bin/bash

# Document Platform 一键部署脚本

echo "=== Document Platform 部署脚本 ==="

# 检测系统
if [ -f /etc/redhat-release ]; then
    # CentOS/RHEL
    OS="centos"
elif [ -f /etc/debian_version ]; then
    # Debian/Ubuntu
    OS="debian"
else
    echo "不支持的操作系统"
    exit 1
fi

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "安装 Node.js..."
    if [ "$OS" = "centos" ]; then
        curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
        yum install -y nodejs
    else
        curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
        apt-get install -y nodejs
    fi
fi

# 安装 PM2
echo "安装 PM2..."
npm install -g pm2

# 安装依赖
echo "安装依赖..."
npm install --production

# 构建前端
echo "构建前端..."
npm run build:prod

# 启动服务
echo "启动服务..."
pm2 stop document-platform 2>/dev/null || true
pm2 delete document-platform 2>/dev/null || true
pm2 start server.js --name document-platform

# 保存 PM2 进程列表
pm2 save

echo "=== 部署完成 ==="
echo "服务已启动，访问 http://你的服务器IP:3000"
