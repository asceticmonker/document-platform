// 快速测试登录
const initSqlJs = require('sql.js');
const fs = require('fs');
const bcrypt = require('bcryptjs');

(async () => {
  const SQL = await initSqlJs();
  const db = new SQL.Database(fs.readFileSync('./data/database.sqlite'));

  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  stmt.bind(['admin']);
  stmt.step();
  const user = stmt.getAsObject();
  stmt.free();

  console.log('用户:', JSON.stringify(user, null, 2));
  console.log('密码验证:', bcrypt.compareSync('admin123', user.password || ''));

  db.close();
  process.exit(0);
})();
