const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("../db");
const { jwtSecret } = require("../config");
const requireAuth = require("../middleware/auth");

const router = express.Router();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizePhone(phone) {
  return phone.replace(/[\s()-]/g, "");
}

function isValidPhone(phone) {
  return /^\+?\d{10,15}$/.test(phone);
}

function buildAuthToken(user) {
  return jwt.sign({ sub: user.id, username: user.username }, jwtSecret, {
    expiresIn: "12h"
  });
}

router.post("/register", async (req, res) => {
  const username = String(req.body.username || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const email = String(req.body.email || "").trim().toLowerCase();
  const phone = normalizePhone(String(req.body.phone || "").trim());

  if (username.length < 3 || password.length < 6 || !email || !phone) {
    return res
      .status(400)
      .json({ message: "Username, email, phone and password are required" });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }

  if (!isValidPhone(phone)) {
    return res.status(400).json({ message: "Enter a valid phone number (10-15 digits)" });
  }

  const existing = db.prepare("SELECT id FROM users WHERE username = ?").get(username);
  if (existing) {
    return res.status(409).json({ message: "Username already exists" });
  }

  const existingEmail = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existingEmail) {
    return res.status(409).json({ message: "Email already exists" });
  }

  const existingPhone = db.prepare("SELECT id FROM users WHERE phone = ?").get(phone);
  if (existingPhone) {
    return res.status(409).json({ message: "Phone number already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const info = db
    .prepare("INSERT INTO users (username, email, phone, password_hash) VALUES (?, ?, ?, ?)")
    .run(username, email, phone, passwordHash);

  return res.status(201).json({
    message: "User registered",
    user: { id: info.lastInsertRowid, username, email, phone }
  });
});

router.post("/login", async (req, res) => {
  const identifier = String(
    req.body.identifier || req.body.username || req.body.email || ""
  )
    .trim()
    .toLowerCase();
  const password = String(req.body.password || "");

  if (!identifier || !password) {
    return res.status(400).json({ message: "Username or email and password are required" });
  }

  const user = db
    .prepare("SELECT id, username, email, phone, password_hash, created_at FROM users WHERE username = ? OR email = ?")
    .get(identifier, identifier);

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const validPassword = await bcrypt.compare(password, user.password_hash);
  if (!validPassword) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = buildAuthToken(user);

  return res.status(200).json({
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      created_at: user.created_at
    }
  });
});

router.get("/me", requireAuth, (req, res) => {
  const user = db
    .prepare("SELECT id, username, email, phone, created_at FROM users WHERE id = ?")
    .get(req.user.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.status(200).json({ user });
});

router.put("/me", requireAuth, (req, res) => {
  const existing = db
    .prepare("SELECT id, username, email, phone, created_at FROM users WHERE id = ?")
    .get(req.user.id);

  if (!existing) {
    return res.status(404).json({ message: "User not found" });
  }

  const nextUsername = String(req.body.username ?? existing.username)
    .trim()
    .toLowerCase();
  const nextEmail = String(req.body.email ?? existing.email)
    .trim()
    .toLowerCase();
  const nextPhone = normalizePhone(String(req.body.phone ?? existing.phone).trim());

  if (nextUsername.length < 3) {
    return res.status(400).json({ message: "Username must be at least 3 chars" });
  }

  if (!isValidEmail(nextEmail)) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }

  if (!isValidPhone(nextPhone)) {
    return res.status(400).json({ message: "Enter a valid phone number (10-15 digits)" });
  }

  const usernameTaken = db
    .prepare("SELECT id FROM users WHERE username = ? AND id != ?")
    .get(nextUsername, existing.id);
  if (usernameTaken) {
    return res.status(409).json({ message: "Username already exists" });
  }

  const emailTaken = db
    .prepare("SELECT id FROM users WHERE email = ? AND id != ?")
    .get(nextEmail, existing.id);
  if (emailTaken) {
    return res.status(409).json({ message: "Email already exists" });
  }

  const phoneTaken = db
    .prepare("SELECT id FROM users WHERE phone = ? AND id != ?")
    .get(nextPhone, existing.id);
  if (phoneTaken) {
    return res.status(409).json({ message: "Phone number already exists" });
  }

  db.prepare("UPDATE users SET username = ?, email = ?, phone = ? WHERE id = ?").run(
    nextUsername,
    nextEmail,
    nextPhone,
    existing.id
  );

  const updated = db
    .prepare("SELECT id, username, email, phone, created_at FROM users WHERE id = ?")
    .get(existing.id);
  const token = buildAuthToken(updated);

  return res.status(200).json({
    message: "Profile updated",
    token,
    user: updated
  });
});

module.exports = router;
