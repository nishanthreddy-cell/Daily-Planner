function toTaskDto(row) {
  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    category: row.category || "General",
    rating: Number.isInteger(row.rating) ? row.rating : Number(row.rating || 0),
    is_completed: Boolean(row.is_completed),
    scheduled_for: row.scheduled_for || null,
    created_at: row.created_at
  };
}

module.exports = { toTaskDto };
