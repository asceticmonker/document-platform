# Document Platform 部署指南

## 上传项目（重要！）

你需要上传**整个项目目录**，而不是只上传 server2：

```
正确的目录结构:
document-platform/    ← 上传这个整个文件夹
├── client/           ← 必须包含！
└── server2/
    ├── server.js
    ├── package.json
    └── ...
```

### 上传方法

**方法1: 直接上传整个文件夹**
```bash
# 在本机执行，把整个 document-platform 传到服务器
scp -r document-platform root@你的服务器IP:/root/
```

**方法2: 如果只能传 server2，那就需要额外拉取 client**
```bash
# 1. 先上传 server2
scp -r server2 root@你的服务器IP:/root/server2

# 2. 登录服务器后，进入 server2 目录
cd /root/server2

# 3. 克隆或下载 client 目录
git clone 你的项目client地址 client
# 或者用其他方式把 client 目录放到 /root/document-platform/client
```

---

## 一键部署

上传完整项目后，执行：

```bash
ssh root@你的服务器IP
cd /root/document-platform/server2
bash deploy.sh
```

---

## 开放防火墙

```bash
# CentOS
firewall-cmd --permanent --add-port=3000/tcp
firewall-cmd --reload

# Ubuntu
ufw allow 3000/tcp
ufw reload
```

---

## 访问

```
http://你的服务器IP:3000
```

默认账号：`admin` / `admin123`

---

## 常用命令

```bash
# 查看状态
pm2 status

# 重启
pm2 restart document-platform

# 查看日志
pm2 logs document-platform

# 停止
pm2 stop document-platform
```

---

## 数据备份

```bash
# 备份数据库
cp /root/document-platform/server2/data/database.sqlite /backup/
```
