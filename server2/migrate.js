const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const dataDir = path.join(__dirname, 'data');
const jsonPath = path.join(dataDir, 'db.json');
const dbPath = path.join(dataDir, 'database.sqlite');

function toVal(v) {
  return v === undefined ? null : v;
}

async function migrate() {
  // Load JSON data
  const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

  // Initialize SQL.js
  const SQL = await initSqlJs();

  // Load existing SQLite database
  const buffer = fs.readFileSync(dbPath);
  const db = new SQL.Database(buffer);

  // Migrate users (skip admin, already exists)
  let userCount = 0;
  for (const user of jsonData.users) {
    if (user.username === 'admin') continue;
    db.run('INSERT INTO users (username, password, role, avatar, created_at) VALUES (?, ?, ?, ?, ?)',
      [toVal(user.username), toVal(user.password), toVal(user.role) || 'user', toVal(user.avatar), toVal(user.created_at)]);
    userCount++;
  }
  console.log(`Migrated ${userCount} users`);

  // Migrate documents
  for (const doc of jsonData.documents) {
    const now = toVal(doc.updated_at) || toVal(doc.created_at) || new Date().toISOString();
    db.run('INSERT INTO documents (title, content, type, category, tags, author_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [toVal(doc.title), toVal(doc.content), toVal(doc.type), toVal(doc.category), toVal(doc.tags), toVal(doc.author_id), toVal(doc.created_at), now]);
  }
  console.log(`Migrated ${jsonData.documents.length} documents`);

  // Migrate files
  for (const file of jsonData.files) {
    db.run('INSERT INTO files (filename, originalname, mimetype, size, folder, category, uploaded_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [toVal(file.filename), toVal(file.originalname), toVal(file.mimetype), toVal(file.size), toVal(file.folder), toVal(file.category), toVal(file.uploaded_by), toVal(file.created_at)]);
  }
  console.log(`Migrated ${jsonData.files.length} files`);

  // Migrate folders
  for (const folder of jsonData.folders) {
    db.run('INSERT INTO folders (name, parent_id, created_at) VALUES (?, ?, ?)',
      [toVal(folder.name), toVal(folder.parent_id), toVal(folder.created_at)]);
  }
  console.log(`Migrated ${jsonData.folders.length} folders`);

  // Save to file
  const data = db.export();
  fs.writeFileSync(dbPath, Buffer.from(data));

  console.log('Migration completed successfully!');
}

migrate().catch(console.error);
