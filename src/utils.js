export function todayLocalStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function isValidDateStr(value) {
  if (typeof value !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const t = Date.parse(value);
  return !Number.isNaN(t);
}

export function getStatusLabel(status) {
  const labels = {
    backlog: "Бэклог",
    playing: "Прохожу",
    completed: "Пройдено",
    dropped: "Брошено",
  };
  return labels[status] || status;
}

export function getStars(rating) {
  if (rating === null) return "—";
  const fullStars = Math.round(rating / 2);
  return "★".repeat(fullStars) + "☆".repeat(5 - fullStars);
}
