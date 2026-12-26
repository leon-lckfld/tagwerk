/* Todoist-Aufgaben: Laden, Anzeigen, Abhaken. Die Filter- und Sortierlogik steht in tasks-logic.js */
const TD = "https://api.todoist.com/api/v1";

/* ---------- Netzwerk ---------- */
async function tdFetch(path, token, opts = {}) {
  const res = await fetchT(TD + path, { ...opts, headers: { Authorization: `Bearer ${token}`, ...(opts.headers || {}) } });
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
let tdSeq = 0;
let tdShown = null; // { ts, token } der angezeigten Liste
const tdPoller = poller(5 * 60 * 1000, () => { if (S && S.modules.tasks) loadTasks(S); });
let tdLast = []; // zuletzt angezeigte offene Aufgaben, auch für den Fokusmodus

function dueLabel(t, today) {
  const d = t.due && t.due.date;
  if (!d) return { text: "", late: false };
  const day = d.slice(0, 10), hasTime = d.includes("T");
  const time = hasTime ? hhmm(d) : "";
  if (day < today) return { text: new Date(day + "T00:00").toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }), late: true };
  if (day === today) return { text: time, late: hasTime && new Date(d) < new Date() };
  const lbl = day === dayPlus(today, 1) ? "morgen" : new Date(day + "T00:00").toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
  return { text: time ? `${lbl} ${time}` : lbl, late: false };
}

/* Zahl am Knopf. Ein Ausfall soll auch bei zugeklappter Liste auffallen. */
function renderTaskCount(problem = "") {
  const n = $("task-count");
  n.textContent = problem ? "!" : tdShown ? String(tdLast.length) : "";
  n.title = problem;
}

function renderTasks(tasks, s) {
  const list = $("task-list"), status = $("task-status");
  const today = localDay();
  list.textContent = "";
  status.textContent = tasks.length ? "" : "Alles erledigt.";
  tdLast = tasks.slice();
  renderTaskCount();
  fmRefresh();
  for (const t of tasks) {
    const { text, late } = dueLabel(t, today);
    const li = el("li", `p${t.priority}` + (late ? " overdue" : ""));
    const btn = el("button", "check"); btn.type = "button"; btn.title = "Erledigt"; btn.setAttribute("aria-label", `${t.content}: erledigt`);
    const star = el("button", "star"); star.type = "button"; setIcon(star, "star", "Als Aufgabe des Tages wählen"); star.dataset.id = String(t.id);
    star.addEventListener("click", () => { if (!mainLocked()) setMainFromTask(t); });
    li.append(btn, el("span", "t-title", t.content), star);
    if (text) li.append(el("span", "time", text));
    btn.addEventListener("click", async () => {
      li.classList.add("done");
      try {
        await tdFetch(`/tasks/${t.id}/close`, s.tasks.token, { method: "POST" });
        logDone(t.content);
        tdLast = tdLast.filter((x) => String(x.id) !== String(t.id));
        renderTaskCount();
        if (mainCur && mainCur.id === String(t.id) && !mainCur.done) saveMain({ ...mainCur, done: true });
        setTimeout(() => li.remove(), 500);
      }
      catch (e) { li.classList.remove("done"); status.textContent = "Konnte die Aufgabe nicht abhaken."; }
    });
    list.append(li);
  }
  markStars();
}

async function loadTasks(s) {
  const seq = ++tdSeq; // Antworten älterer Abrufe verwerfen
  const status = $("task-status");
  if (tdShown && tdShown.token !== s.tasks.token) { tdShown = null; tdLast = []; $("task-list").textContent = ""; }
  if (!s.tasks.token) { status.textContent = "Verbinde Todoist in den Einstellungen unter Dienste."; renderTaskCount(); return; }
  try {
    const q = tdQuery(s.tasks.scopes);
    if (!q) { tdShown = null; renderTasks([], s); status.textContent = "Wähle in den Einstellungen unter Dienste eine Fälligkeit aus."; return; }
    const raw = await tdPaged("/tasks/filter", s.tasks.token, { query: q });
    if (seq !== tdSeq) return;
    const unique = Array.from(new Map(raw.map((t) => [String(t.id), t])).values());
    tdShown = { ts: Date.now(), token: s.tasks.token };
    renderTasks(sortTasks(filterTasks(unique, s.tasks, localDay()), s.tasks.sort), s);
  } catch (e) {
    if (seq !== tdSeq) return;
    status.textContent = (/40[13]/.test(e.message) ? "Todoist-Token ungültig." : "Todoist nicht erreichbar.") + (tdShown ? ` ${standText(tdShown.ts)}.` : "");
    renderTaskCount(status.textContent);
  }
}

onRender(async (s) => {
  tdPoller.stop();
  if (!s.modules.tasks) return;
  tdPoller.start();
  await loadTasks(s);
}, { net: true, on: ["tasks", "modules"] });
