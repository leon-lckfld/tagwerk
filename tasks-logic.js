/* Todoist: reine Logik für Zeitraum, Priorität, Projekte und Sortierung. Ohne Seitenzugriffe, damit tests/ sie prüfen kann. Braucht localDay aus core.js. */
const TD_SCOPE_QUERY = { overdue: "overdue", today: "today", tomorrow: "tomorrow", week: "7 days", nodate: "no date" };

function tdQuery(scopes) {
  return scopes.map((s) => TD_SCOPE_QUERY[s]).filter(Boolean).join(" | ");
}
function dayPlus(day, n) {
  const [y, m, d] = day.split("-").map(Number);
  return localDay(new Date(y, m - 1, d + n));
}
function taskBucket(task, today) {
  const d = task.due && task.due.date;
  if (!d) return "nodate";
  const day = d.slice(0, 10);
  if (day < today) return "overdue";
  if (day === today) return "today";
  if (day === dayPlus(today, 1)) return "tomorrow";
  if (day <= dayPlus(today, 7)) return "week";
  return "later";
}
function filterTasks(tasks, cfg, today) {
  const sc = new Set(cfg.scopes);
  const bucketOk = (b) => cfg.allOpen || sc.has(b) || (b === "tomorrow" && sc.has("week"));
  const prio = new Set(cfg.priorities);
  const proj = new Set(cfg.projects);
  return tasks.filter((t) => bucketOk(taskBucket(t, today))
    && prio.has(t.priority)
    && (proj.size === 0 || proj.has(String(t.project_id))));
}
function sortTasks(tasks, mode) {
  const when = (t) => (t.due && t.due.date) || "9999";
  return tasks.slice().sort((a, b) => mode === "date"
    ? when(a).localeCompare(when(b)) || b.priority - a.priority
    : b.priority - a.priority || when(a).localeCompare(when(b)));
}

if (typeof module !== "undefined") module.exports = { TD_SCOPE_QUERY, tdQuery, taskBucket, filterTasks, sortTasks, dayPlus };
