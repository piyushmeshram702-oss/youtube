const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.join(__dirname, process.env.DATABASE_PATH || '../streamsphere.db');
const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    video_url TEXT NOT NULL,
    category TEXT DEFAULT 'Other',
    visibility TEXT DEFAULT 'public' CHECK(visibility IN ('public', 'private', 'unlisted')),
    uploaded_by INTEGER NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_videos_visibility ON videos(visibility);
  CREATE INDEX IF NOT EXISTS idx_videos_uploaded_by ON videos(uploaded_by);
  CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
`);

// Helper function to get user by email
function getUserByEmail(email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

// Helper function to create user
function createUser(name, email, password) {
  const hashedPassword = bcrypt.hashSync(password, 12);
  const stmt = db.prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)');
  const result = stmt.run(name, email, hashedPassword);
  return getUserById(result.lastInsertRowid);
}

// Helper function to get user by ID
function getUserById(id) {
  return db.prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?').get(id);
}

// Helper function to get user with password (for login)
function getUserWithPassword(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

// Export database and helpers
module.exports = {
  db,
  getUserByEmail,
  createUser,
  getUserById,
  getUserWithPassword
};
