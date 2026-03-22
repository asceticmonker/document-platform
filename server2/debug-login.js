const initSqlJs = require('sql.js');
const fs = require('fs');
const bcrypt = require('bcryptjs');

async function test() {
  const SQL = await initSqlJs();
  const db = new SQL.Database(fs.readFileSync('./data/database.sqlite'));

  console.log('=== 测试数据库查询 ===');

  // 测试 findOne
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  stmt.bind(['admin']);
  stmt.step();
  const user = stmt.getAsObject();
  stmt.free();

  console.log('查询到的用户:', user);
  console.log('用户密码:', user.password);

  // 测试密码
  const result = bcrypt.compareSync('admin123', user.password);
  console.log('密码验证结果:', result);

  db.close();
}

test();
