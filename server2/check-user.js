const initSqlJs = require('sql.js');
const fs = require('fs');

async function check() {
  const SQL = await initSqlJs();
  const db = new SQL.Database(fs.readFileSync('./data/database.sqlite'));

  const users = db.exec('SELECT id, username, password, role FROM users');
  if (users.length > 0) {
    console.log('用户数据:');
    users[0].values.forEach(row => {
      console.log('ID:', row[0], '| 用户名:', row[1], '| 密码:', row[2] ? row[2].substring(0, 30) + '...' : 'null', '| 角色:', row[3]);
    });
  }

  // 测试 bcrypt
  const bcrypt = require('bcryptjs');
  const user = users[0].values[0];
  if (user) {
    console.log('\n测试密码验证:');
    console.log('存储的密码哈希:', user[2]);
    console.log('测试 admin123:', bcrypt.compareSync('admin123', user[2]));
  }

  db.close();
}

check();
