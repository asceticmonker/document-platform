const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'database.sqlite');

let db = null;

// Initialize database
async function initDatabase() {
  const SQL = await initSqlJs();

  // Load existing database or create new one
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
    console.log('Loaded existing database');
  } else {
    db = new SQL.Database();
    console.log('Created new database');
  }

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      avatar TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT,
      type TEXT DEFAULT 'rich-text',
      category TEXT,
      tags TEXT,
      author_id INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (author_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      originalname TEXT NOT NULL,
      mimetype TEXT,
      size INTEGER,
      folder TEXT DEFAULT '/',
      category TEXT,
      uploaded_by INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (uploaded_by) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS folders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      parent_id INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (parent_id) REFERENCES folders(id)
    )
  `);

  // Initialize default admin user
  const stmt = db.prepare('SELECT id FROM users WHERE username = ?');
  stmt.bind(['admin']);
  const hasAdmin = stmt.step();
  stmt.free();

  if (!hasAdmin) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.run('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', ['admin', hashedPassword, 'admin']);
    console.log('Default admin user created: admin / admin123');
    saveDatabase();
  }

  return db;
}

// Save database to file
function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

// Simple query helpers - keep same API as before
const dbHelpers = {
  getAll: (table) => {
    const stmt = db.prepare(`SELECT * FROM ${table}`);
    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
  },

  getById: (table, id) => {
    const stmt = db.prepare(`SELECT * FROM ${table} WHERE id = ?`);
    stmt.bind([parseInt(id)]);
    stmt.step();
    const row = stmt.getAsObject();
    stmt.free();
    return row && row.id ? row : null;
  },

  insert: (table, item) => {
    const now = new Date().toISOString();
    item.created_at = now;

    const columns = Object.keys(item);
    const values = Object.values(item);
    const placeholders = columns.map(() => '?').join(', ');

    db.run(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`, values);

    // Get last inserted id
    const stmt = db.prepare('SELECT last_insert_rowid() as id');
    stmt.step();
    item.id = stmt.getAsObject().id;
    stmt.free();

    saveDatabase();
    return item;
  },

  update: (table, id, updates) => {
    updates.updated_at = new Date().toISOString();

    const setClause = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    const values = [...Object.values(updates), parseInt(id)];

    db.run(`UPDATE ${table} SET ${setClause} WHERE id = ?`, values);
    saveDatabase();

    return dbHelpers.getById(table, id);
  },

  delete: (table, id) => {
    db.run(`DELETE FROM ${table} WHERE id = ?`, [parseInt(id)]);
    saveDatabase();
    return true;
  },

  findOne: (table, conditions) => {
    const keys = Object.keys(conditions);
    const values = Object.values(conditions);
    const whereClause = keys.map(k => `${k} = ?`).join(' AND ');

    console.log(`[DEBUG] findOne: SELECT * FROM ${table} WHERE ${whereClause}`, values);

    const stmt = db.prepare(`SELECT * FROM ${table} WHERE ${whereClause}`);
    stmt.bind(values);

    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      console.log(`[DEBUG] findOne result:`, row ? row.username : null);
      return row;
    }
    stmt.free();
    console.log(`[DEBUG] findOne result: null`);
    return null;
  },

  query: (table, filter) => {
    let sql = `SELECT * FROM ${table}`;
    const values = [];

    if (filter && Object.keys(filter).length > 0) {
      const whereParts = [];
      for (const [key, value] of Object.entries(filter)) {
        if (typeof value === 'string' && value.includes('%')) {
          whereParts.push(`${key} LIKE ?`);
          values.push(value.replace(/%/g, '%'));
        } else {
          whereParts.push(`${key} = ?`);
          values.push(value);
        }
      }
      sql += ' WHERE ' + whereParts.join(' AND ');
    }

    const stmt = db.prepare(sql);
    if (values.length > 0) {
      stmt.bind(values);
    }
    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
  },

  raw: () => {
    return {
      users: dbHelpers.getAll('users'),
      documents: dbHelpers.getAll('documents'),
      files: dbHelpers.getAll('files'),
      folders: dbHelpers.getAll('folders')
    };
  },

  getDb: () => db
};

// Initialize and export
const dbPromise = initDatabase().then(() => {
  console.log('SQLite database initialized');
  return dbHelpers;
});

// Export both the promise and helpers
module.exports = dbPromise;
module.exports.default = dbHelpers;
module.exports.dbHelpers = dbHelpers;
