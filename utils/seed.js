const bcrypt = require("bcryptjs");
const { getDb, get, all, run } = require("../models/db");

async function seed() {
  await getDb();

  // Drop and recreate tables to ensure clean schema
  run("DROP TABLE IF EXISTS records");
  run("DROP TABLE IF EXISTS users");
  
  run(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'viewer',
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  run(`
    CREATE TABLE records (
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
    )
  `);

  const defaultUsers = [
    { name: "Admin User", email: "admin@demo.com", password: "admin123", role: "admin", status: "active" },
    { name: "Analyst User", email: "analyst@demo.com", password: "analyst123", role: "analyst", status: "active" },
    { name: "Viewer User", email: "viewer@demo.com", password: "viewer123", role: "viewer", status: "active" },
  ];

  for (const user of defaultUsers) {
    const hashedPassword = bcrypt.hashSync(user.password, 10);
    run(
      "INSERT INTO users (name, email, password, role, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))",
      [user.name, user.email, hashedPassword, user.role, user.status]
    );
    console.log(`Created user ${user.email} with status: ${user.status}`);
  }

  const users = all("SELECT id FROM users ORDER BY id ASC");
  const userId = users.length ? users[0].id : 1;
  const categories = ["Salary", "Rent", "Utilities", "Groceries", "Entertainment", "Freelance", "Travel", "Insurance"];
  const now = new Date();

  for (let i = 0; i < 60; i += 1) {
    const type = i % 3 === 0 ? "income" : "expense";
    const amount = Number((Math.random() * (type === "income" ? 1500 : 500) + (type === "income" ? 1200 : 50)).toFixed(2));
    const category = categories[Math.floor(Math.random() * categories.length)];
    const date = new Date(now.getTime() - Math.floor(Math.random() * 120) * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const notes = type === "income" ? "Monthly income" : "Expense record";

    run(
      "INSERT INTO records (amount, type, category, date, notes, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))",
      [amount, type, category, date, notes, userId]
    );
  }

  console.log("Inserted 60 demo financial records.");
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
