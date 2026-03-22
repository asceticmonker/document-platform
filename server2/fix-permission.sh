#!/bin/bash

# 修复权限问题

cd /root/document-platform

# 修复目录权限
chown -R root:root client server2

# 删除旧的 node_modules 重新安装
echo "清理并重新安装依赖..."

echo "安装后端依赖..."
cd server2
rm -rf node_modules package-lock.json
npm install

echo "安装前端依赖..."
cd ../client
rm -rf node_modules package-lock.json
npm install

echo "完成！"
