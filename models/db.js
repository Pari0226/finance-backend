const fs = require("fs");
const path = require("path");
const initSqlJs = require("sql.js");

const DB_FILE = process.env.DB_FILE || path.join(__dirname, "..", "data", "database.sqlite");
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });

let db;
let SQL;

async function loadDatabase() {
  if (db) return db;

  SQL = await initSqlJs({
    locateFile: (file) => path.join(__dirname, "..", "node_modules", "sql.js", "dist", file),
  });

  if (fs.existsSync(DB_FILE)) {
    const fileData = fs.readFileSync(DB_FILE);
    db = new SQL.Database(fileData);
  } else {
    db = new SQL.Database();
  }

  initSchema();
  return db;
}

function saveDatabase() {
  const data = db.export();
  fs.writeFileSync(DB_FILE, Buffer.from(data));
}

function initSchema() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'viewer',
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      notes TEXT,
      created_by INTEGER NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (created_by) REFERENCES users(id)
    );
  `);
  saveDatabase();
}

async function getDb() {
  await loadDatabase();
  return db;
}

function prepare(statement, params = []) {
  const stmt = db.prepare(statement);
  stmt.bind(params);
  return stmt;
}

function get(statement, params = []) {
  const stmt = prepare(statement, params);
  const result = stmt.step();
  if (!result) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject();
  stmt.free();
  return row;
}

function all(statement, params = []) {
  const stmt = prepare(statement, params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function run(statement, params = []) {
  const stmt = prepare(statement, params);
  stmt.step();
  stmt.free();
  saveDatabase();
}

function insert(statement, params = []) {
  run(statement, params);
  const result = get("SELECT last_insert_rowid() AS id");
  return result ? result.id : null;
}

module.exports = { getDb, get, all, run, insert };
