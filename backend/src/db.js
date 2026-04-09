const Database = require("better-sqlite3");
const { dbPath } = require("./config");

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT,
    phone TEXT,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'General',
    rating INTEGER NOT NULL DEFAULT 0,
    is_completed INTEGER NOT NULL DEFAULT 0,
    scheduled_for TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

const userColumns = db.prepare("PRAGMA table_info(users)").all();
const hasEmail = userColumns.some((column) => column.name === "email");
if (!hasEmail) {
  db.exec("ALTER TABLE users ADD COLUMN email TEXT");
}

const hasPhone = userColumns.some((column) => column.name === "phone");
if (!hasPhone) {
  db.exec("ALTER TABLE users ADD COLUMN phone TEXT");
}

db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_unique ON users(email) WHERE email IS NOT NULL");
db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_phone_unique ON users(phone) WHERE phone IS NOT NULL");

const taskColumns = db.prepare("PRAGMA table_info(tasks)").all();
const hasScheduledFor = taskColumns.some((column) => column.name === "scheduled_for");
if (!hasScheduledFor) {
  db.exec("ALTER TABLE tasks ADD COLUMN scheduled_for TEXT");
}

const hasCategory = taskColumns.some((column) => column.name === "category");
if (!hasCategory) {
  db.exec("ALTER TABLE tasks ADD COLUMN category TEXT NOT NULL DEFAULT 'General'");
}

const hasRating = taskColumns.some((column) => column.name === "rating");
if (!hasRating) {
  db.exec("ALTER TABLE tasks ADD COLUMN rating INTEGER NOT NULL DEFAULT 0");
}

module.exports = db;
