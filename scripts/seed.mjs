// Creates or updates the single admin account. Never exposed over HTTP.
// Usage: ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='...' npm run seed
import bcrypt from "bcryptjs";
import { existsSync } from "node:fs";
import { getDb } from "../lib/db.js";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD.");
  process.exit(1);
}
if (password.length < 12) {
  console.error("ADMIN_PASSWORD must be at least 12 characters.");
  process.exit(1);
}

const db = await getDb();
const hash = await bcrypt.hash(password, 12);
const existing = await db.query("SELECT id FROM users WHERE role = 'admin'");
if (existing.length > 1) {
  console.error("More than one admin exists; refusing to continue.");
  process.exit(1);
}
if (existing.length === 1) {
  await db.query("UPDATE users SET email = $1, password_hash = $2 WHERE id = $3", [
    email,
    hash,
    existing[0].id,
  ]);
  console.log(`Updated admin account: ${email}`);
} else {
  await db.query("INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'admin')", [
    email,
    hash,
  ]);
  console.log(`Created admin account: ${email}`);
}
await db.close();
