const express = require("express");

const db = require("../db");
const requireAuth = require("../middleware/auth");
const { toTaskDto } = require("../utils/taskMappers");

const router = express.Router();

router.use(requireAuth);

function parseScheduledFor(value) {
  if (value === undefined || value === null || value === "") {
    return { ok: true, value: null };
  }

  if (typeof value !== "string") {
    return { ok: false, message: "scheduled_for must be a date string (YYYY-MM-DD)" };
  }

  const trimmed = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return { ok: false, message: "scheduled_for must be in YYYY-MM-DD format" };
  }

  const parsed = new Date(`${trimmed}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { ok: false, message: "scheduled_for is not a valid date" };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (parsed.getTime() < today.getTime()) {
    return { ok: false, message: "scheduled_for must be today or a future date" };
  }

  return { ok: true, value: trimmed };
}

function parseCategory(value) {
  if (value === undefined || value === null || value === "") {
    return { ok: true, value: "General" };
  }

  if (typeof value !== "string") {
    return { ok: false, message: "category must be a string" };
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return { ok: false, message: "category cannot be empty" };
  }

  if (trimmed.length > 40) {
    return { ok: false, message: "category must be at most 40 characters" };
  }

  return { ok: true, value: trimmed };
}

function parseRating(value) {
  if (value === undefined || value === null || value === "") {
    return { ok: true, value: 0 };
  }

  const number = Number(value);
  if (!Number.isInteger(number) || number < 0 || number > 5) {
    return { ok: false, message: "rating must be an integer between 0 and 5" };
  }

  return { ok: true, value: number };
}

router.get("/", (req, res) => {
  const search = String(req.query.search || "").trim();
  const completed = req.query.completed;
  const category = String(req.query.category || "").trim();
  const sort = String(req.query.sort || "desc").toLowerCase();
  const ratingGte = req.query.rating_gte;

  const whereParts = ["user_id = ?"];
  const params = [req.user.id];

  if (search) {
    whereParts.push("LOWER(title) LIKE ?");
    params.push(`%${search.toLowerCase()}%`);
  }

  if (completed === "true" || completed === "false") {
    whereParts.push("is_completed = ?");
    params.push(completed === "true" ? 1 : 0);
  }

  if (category) {
    whereParts.push("LOWER(category) = ?");
    params.push(category.toLowerCase());
  }

  if (ratingGte !== undefined && ratingGte !== "") {
    const parsedRatingGte = Number(ratingGte);
    if (!Number.isInteger(parsedRatingGte) || parsedRatingGte < 0 || parsedRatingGte > 5) {
      return res.status(400).json({ message: "rating_gte must be an integer between 0 and 5" });
    }
    whereParts.push("rating >= ?");
    params.push(parsedRatingGte);
  }

  const orderBy =
    sort === "rating_desc"
      ? "rating DESC, datetime(created_at) DESC, id DESC"
      : sort === "rating_asc"
        ? "rating ASC, datetime(created_at) DESC, id DESC"
        : sort === "asc"
          ? "datetime(created_at) ASC, id ASC"
          : "datetime(created_at) DESC, id DESC";

  const rows = db
    .prepare(
      `SELECT id, user_id, title, category, rating, is_completed, scheduled_for, created_at
       FROM tasks
       WHERE ${whereParts.join(" AND ")}
       ORDER BY ${orderBy}`
    )
    .all(...params);

  return res.status(200).json(rows.map(toTaskDto));
});

router.post("/", (req, res) => {
  const title = String(req.body.title || "").trim();
  const parsedScheduledFor = parseScheduledFor(req.body.scheduled_for);
  const parsedCategory = parseCategory(req.body.category);
  const parsedRating = parseRating(req.body.rating);

  if (!title) {
    return res.status(400).json({ message: "Task title is required" });
  }

  if (!parsedScheduledFor.ok) {
    return res.status(400).json({ message: parsedScheduledFor.message });
  }

  if (!parsedCategory.ok) {
    return res.status(400).json({ message: parsedCategory.message });
  }

  if (!parsedRating.ok) {
    return res.status(400).json({ message: parsedRating.message });
  }

  const info = db
    .prepare("INSERT INTO tasks (user_id, title, category, rating, is_completed, scheduled_for) VALUES (?, ?, ?, ?, 0, ?)")
    .run(req.user.id, title, parsedCategory.value, parsedRating.value, parsedScheduledFor.value);

  const row = db
    .prepare("SELECT id, user_id, title, category, rating, is_completed, scheduled_for, created_at FROM tasks WHERE id = ?")
    .get(info.lastInsertRowid);

  return res.status(201).json(toTaskDto(row));
});

router.put("/:id", (req, res) => {
  const taskId = Number(req.params.id);
  if (!Number.isInteger(taskId) || taskId <= 0) {
    return res.status(400).json({ message: "Invalid task id" });
  }

  const existing = db
    .prepare("SELECT id, user_id, title, category, rating, is_completed, scheduled_for, created_at FROM tasks WHERE id = ? AND user_id = ?")
    .get(taskId, req.user.id);

  if (!existing) {
    return res.status(404).json({ message: "Task not found" });
  }

  const nextTitle =
    typeof req.body.title === "string" ? req.body.title.trim() : existing.title;

  const nextCompleted =
    typeof req.body.is_completed === "boolean"
      ? req.body.is_completed
      : Boolean(existing.is_completed);

  const parsedScheduledFor =
    req.body.scheduled_for !== undefined
      ? parseScheduledFor(req.body.scheduled_for)
      : { ok: true, value: existing.scheduled_for || null };

  const parsedCategory =
    req.body.category !== undefined
      ? parseCategory(req.body.category)
      : { ok: true, value: existing.category || "General" };

  const parsedRating =
    req.body.rating !== undefined
      ? parseRating(req.body.rating)
      : { ok: true, value: Number(existing.rating || 0) };

  if (!nextTitle) {
    return res.status(400).json({ message: "Task title cannot be empty" });
  }

  if (!parsedScheduledFor.ok) {
    return res.status(400).json({ message: parsedScheduledFor.message });
  }

  if (!parsedCategory.ok) {
    return res.status(400).json({ message: parsedCategory.message });
  }

  if (!parsedRating.ok) {
    return res.status(400).json({ message: parsedRating.message });
  }

  db.prepare("UPDATE tasks SET title = ?, category = ?, rating = ?, is_completed = ?, scheduled_for = ? WHERE id = ? AND user_id = ?").run(
    nextTitle,
    parsedCategory.value,
    parsedRating.value,
    nextCompleted ? 1 : 0,
    parsedScheduledFor.value,
    taskId,
    req.user.id
  );

  const updated = db
    .prepare("SELECT id, user_id, title, category, rating, is_completed, scheduled_for, created_at FROM tasks WHERE id = ?")
    .get(taskId);

  return res.status(200).json(toTaskDto(updated));
});

router.delete("/:id", (req, res) => {
  const taskId = Number(req.params.id);
  if (!Number.isInteger(taskId) || taskId <= 0) {
    return res.status(400).json({ message: "Invalid task id" });
  }

  const info = db
    .prepare("DELETE FROM tasks WHERE id = ? AND user_id = ?")
    .run(taskId, req.user.id);

  if (!info.changes) {
    return res.status(404).json({ message: "Task not found" });
  }

  return res.status(200).json({ message: "Task deleted" });
});

module.exports = router;
