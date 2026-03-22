const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const serverDir = __dirname;
const publicDir = path.join(serverDir, 'public');

// 查找 client 目录
let clientDir = path.join(rootDir, 'client');
let needCopyClient = false;

// 如果上级目录没有 client，尝试当前目录
if (!fs.existsSync(clientDir)) {
  clientDir = path.join(serverDir, 'client');
}

// 如果当前目录也没有，提示用户
if (!fs.existsSync(clientDir)) {
  console.error('错误: client 目录不存在');
  console.log('');
  console.log('请确保以下文件都在同一个目录下：');
  console.log('  - server2/  (后端)');
  console.log('  client/    (前端)');
  console.log('');
  console.log('如果你只上传了 server2 目录，请同时上传 client 目录');
  process.exit(1);
}

console.log('开始构建前端...');

// Install client dependencies if needed
if (!fs.existsSync(path.join(clientDir, 'node_modules'))) {
  console.log('安装前端依赖...');
  execSync('npm install', { cwd: clientDir, stdio: 'inherit' });
}

// Build client
console.log('构建前端...');
execSync('npm run build', { cwd: clientDir, stdio: 'inherit' });

// Check if dist exists
const distDir = path.join(clientDir, 'dist');
if (!fs.existsSync(distDir)) {
  console.error('错误: 构建失败，dist 目录不存在');
  process.exit(1);
}

// Clean public dir
if (fs.existsSync(publicDir)) {
  fs.rmSync(publicDir, { recursive: true });
}

// Copy dist to public
console.log('复制文件到 public 目录...');
fs.mkdirSync(publicDir, { recursive: true });

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

copyDir(distDir, publicDir);

console.log('构建完成！');
console.log('运行 npm start 启动服务');
