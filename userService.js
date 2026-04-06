const bcrypt = require("bcryptjs");
const { get, all, insert, run } = require("./models/db");

function findUserByEmail(email) {
  return get("SELECT * FROM users WHERE email = ?", [email]);
}

function listUsers() {
  return all("SELECT id, name, email, role, status, created_at, updated_at FROM users ORDER BY created_at DESC");
}

function getUserById(id) {
  const user = get(
    "SELECT id, name, email, role, status, created_at, updated_at FROM users WHERE id = ?",
    [id]
  );
  if (!user) throw { status: 404, message: "User not found" };
  return user;
}

function createUser({ name, email, password, role = "viewer", status = "active" }) {
  if (findUserByEmail(email)) {
    throw { status: 409, message: "Email already exists" };
  }
  const hashedPassword = bcrypt.hashSync(password, 10);
  const id = insert(
    "INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)",
    [name, email, hashedPassword, role, status]
  );
  return getUserById(id);
}

function updateUser(id, updates) {
  const user = get("SELECT * FROM users WHERE id = ?", [id]);
  if (!user) throw { status: 404, message: "User not found" };

  if (updates.email && updates.email !== user.email && findUserByEmail(updates.email)) {
    throw { status: 409, message: "Email already exists" };
  }

  const name = updates.name ?? user.name;
  const email = updates.email ?? user.email;
  const role = updates.role ?? user.role;
  const status = updates.status ?? user.status;
  const password = updates.password ? bcrypt.hashSync(updates.password, 10) : user.password;

  run(
    "UPDATE users SET name = ?, email = ?, role = ?, status = ?, password = ?, updated_at = datetime('now') WHERE id = ?",
    [name, email, role, status, password, id]
  );
  return getUserById(id);
}

function deleteUser(id) {
  const user = get("SELECT id FROM users WHERE id = ?", [id]);
  if (!user) throw { status: 404, message: "User not found" };
  run("DELETE FROM users WHERE id = ?", [id]);
}

module.exports = { findUserByEmail, listUsers, getUserById, createUser, updateUser, deleteUser };
