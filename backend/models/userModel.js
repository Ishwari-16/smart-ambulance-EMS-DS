import db from '../config/database.js';

export function mapUserRow(row) {
  if (!row) return null;
  return {
    userId: row.user_id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
  };
}

export function findUserByEmailWithPassword(email) {
  return db
    .prepare('SELECT user_id, name, email, password_hash, role, created_at FROM users WHERE email = ?')
    .get(email);
}

export function findUserByIdPublic(userId) {
  const row = db
    .prepare('SELECT user_id, name, email, role, created_at FROM users WHERE user_id = ?')
    .get(userId);
  return mapUserRow(row);
}

export function findAllUsersPublic() {
  const rows = db
    .prepare('SELECT user_id, name, email, role, created_at FROM users ORDER BY user_id ASC')
    .all();
  return rows.map(mapUserRow);
}

export function createUser({ name, email, passwordHash, role }) {
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(name, email, passwordHash, role);
  return findUserByIdPublic(result.lastInsertRowid);
}

export function deleteUserById(userId) {
  const result = db.prepare('DELETE FROM users WHERE user_id = ?').run(userId);
  return result.changes > 0;
}
