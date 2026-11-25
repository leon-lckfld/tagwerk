/* Todoist-Aufgaben mit Filtern für Zeitraum, Priorität und Projekte */
const TD = "https://api.todoist.com/api/v1";
const TD_SCOPE_QUERY = { overdue: "overdue", today: "today", tomorrow: "tomorrow", week: "7 days", nodate: "no date" };

/* ---------- Reine Logik (wird auch automatisch getestet) ---------- */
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

/* ---------- Netzwerk ---------- */
async function tdFetch(path, token, opts = {}) {
  const res = await fetch(TD + path, { ...opts, headers: { Authorization: `Bearer ${token}`, ...(opts.headers || {}) } });
  if (!res.ok) throw new Error(`Todoist ${res.status}`);
  return res.status === 204 ? null : res.json();
}
async function tdPaged(path, token, params = {}, maxPages = 5) {
  let cursor = null;
  const out = [];
  for (let i = 0; i < maxPages; i++) {
    const q = new URLSearchParams({ limit: "200", ...params });
    if (cursor) q.set("cursor", cursor);
    const data = await tdFetch(`${path}?${q}`, token);
    out.push(...(Array.isArray(data) ? data : data.results || []));
    cursor = data && data.next_cursor;
    if (!cursor) break;
  }
  return out;
}
async function tdProjects(token, force = false) {
  const { projectsCache } = await store.get("projectsCache");
  if (!force && projectsCache && Date.now() - projectsCache.ts < 24 * 3600 * 1000 && projectsCache.token === token.slice(-6)) {
    return projectsCache.list;
  }
  const list = (await tdPaged("/projects", token)).map((p) => ({ id: String(p.id), name: p.name }));
  await store.set({ projectsCache: { ts: Date.now(), token: token.slice(-6), list } });
  return list;
}

/* ---------- Anzeige ---------- */
let tdTimer = null, tdExpanded = false;

function dueLabel(t, today) {
  const d = t.due && t.due.date;
  if (!d) return { text: "", late: false };
  const day = d.slice(0, 10), hasTime = d.includes("T");
  const time = hasTime ? new Date(d).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : "";
  if (day < today) return { text: new Date(day + "T00:00").toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }), late: true };
  if (day === today) return { text: time, late: hasTime && new Date(d) < new Date() };
  const lbl = day === dayPlus(today, 1) ? "morgen" : new Date(day + "T00:00").toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
  return { text: time ? `${lbl} ${time}` : lbl, late: false };
}

function renderTasks(tasks, projectNames, s) {
  const list = $("task-list"), status = $("task-status");
  const today = localDay();
  list.innerHTML = "";
  status.textContent = tasks.length ? "" : "Keine Aufgaben passend zu deinen Filtern.";
  const max = s.tasks.max;
  const shown = tdExpanded ? tasks : tasks.slice(0, max);
  $("tasks").classList.toggle("scroll", tdExpanded);
  for (const t of shown) {
    const { text, late } = dueLabel(t, today);
    const li = el("li", `p${t.priority}` + (late ? " overdue" : ""));
    const btn = el("button", "check"); btn.title = "Erledigt";
    const main = el("span", "t-main");
    main.append(el("span", "t-title", t.content));
    const proj = projectNames[String(t.project_id)];
    if (s.tasks.showProject && proj) main.append(el("span", "t-proj", proj));
    const star = el("button", "star", "☆"); star.title = "Als Hauptaufgabe des Tages markieren"; star.dataset.id = String(t.id);
    star.addEventListener("click", () => { if (typeof setMainFromTask === "function") setMainFromTask(t); });
    li.append(btn, main, star);
    if (text) li.append(el("span", "time", text));
    btn.addEventListener("click", async () => {
      li.classList.add("done");
      try { await tdFetch(`/tasks/${t.id}/close`, s.tasks.token, { method: "POST" }); setTimeout(() => li.remove(), 500); }
      catch (e) { li.classList.remove("done"); status.textContent = "Konnte die Aufgabe nicht abhaken."; }
    });
    list.append(li);
  }
  if (typeof markStars === "function") markStars();
  const more = $("task-more");
  if (tasks.length > max) {
    more.hidden = false;
    more.textContent = tdExpanded ? "Weniger anzeigen" : `+ ${tasks.length - max} weitere anzeigen`;
  } else { more.hidden = true; }
}

async function loadTasks(s) {
  const status = $("task-status");
  if (!s.tasks.token) { status.textContent = "Todoist-Token in den Einstellungen eintragen."; $("task-list").innerHTML = ""; $("task-more").hidden = true; return; }
  try {
    let raw;
    if (s.tasks.allOpen) raw = await tdPaged("/tasks", s.tasks.token);
    else {
      const q = tdQuery(s.tasks.scopes);
      if (!q) { renderTasks([], {}, s); status.textContent = "Kein Zeitraum ausgewählt (Einstellungen, Aufgaben)."; return; }
      raw = await tdPaged("/tasks/filter", s.tasks.token, { query: q });
    }
    const unique = Array.from(new Map(raw.map((t) => [String(t.id), t])).values());
    const tasks = sortTasks(filterTasks(unique, s.tasks, localDay()), s.tasks.sort);
    let names = {};
    if (s.tasks.showProject) { try { (await tdProjects(s.tasks.token)).forEach((p) => { names[p.id] = p.name; }); } catch (e) { /* ohne Namen weiter */ } }
    renderTasks(tasks, names, s);
  } catch (e) {
    status.textContent = /40[13]/.test(e.message) ? "Todoist-Token ungültig." : "Todoist nicht erreichbar.";
  }
}

onRender(async (s) => {
  clearInterval(tdTimer);
  if (!s.modules.tasks) return;
  await loadTasks(s);
  tdTimer = setInterval(() => { if (document.visibilityState === "visible") loadTasks(S); }, 5 * 60 * 1000);
});
$("task-more").addEventListener("click", () => { tdExpanded = !tdExpanded; loadTasks(S); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && S && S.modules.tasks) loadTasks(S); });

if (typeof module !== "undefined") module.exports = { tdQuery, taskBucket, filterTasks, sortTasks, dayPlus };
