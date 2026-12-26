/* Hauptaufgabe des Tages: selbst eintippen (wird in Todoist angelegt) oder in der Liste mit dem Stern markieren */
let mainCur = null; // { day, id, content, done }

async function loadMain() {
  const { mainTask } = await store.get("mainTask");
  mainCur = mainTask && mainTask.day === localDay() ? mainTask : null;
}
/* Meldung unter der Hauptaufgabe, auch im Fokusmodus sichtbar */
let mainMsg = "";
function setMainMsg(text) {
  mainMsg = text;
  $("main-status").textContent = text;
  if (typeof fmRefresh === "function") fmRefresh();
}
function showMain() { renderMain(); markStars(); if (typeof fmRefresh === "function") fmRefresh(); }
async function saveMain(m) { mainCur = m; await store.set({ mainTask: m }); showMain(); }

/* Während einer laufenden Session ist die Aufgabe festgehalten, bis sie abgehakt ist */
function mainLocked() {
  return !!(S && S.focus.lockTask && mainCur && !mainCur.done && typeof pomo !== "undefined" && pomo && pomo.steps);
}
let mainBusy = false;
async function completeMain() {
  if (mainBusy) return false;
  mainBusy = true;
  try { return await closeMain(); } finally { mainBusy = false; }
}
async function closeMain() {
  await loadMain(); // Ein anderer Tab kann sie schon abgehakt oder gewechselt haben
  const m = mainCur;
  if (!m || m.done) { showMain(); return true; }
  if (m.id && S.tasks.token) {
    try { await tdFetch(`/tasks/${m.id}/close`, S.tasks.token, { method: "POST" }); }
    catch (e) { setMainMsg("Konnte die Aufgabe in Todoist nicht abhaken."); return false; }
  }
  setMainMsg("");
  logDone(m.content);
  if (typeof tdLast !== "undefined") tdLast = tdLast.filter((x) => String(x.id) !== m.id);
  // Wurde sie währenddessen in einem anderen Tab gewechselt, bleibt die neue stehen
  if (mainCur && mainCur.id === m.id && mainCur.content === m.content) await saveMain({ ...m, done: true });
  if (typeof loadTasks === "function") loadTasks(S);
  return true;
}

function markStars() {
  $$(".star").forEach((b) => {
    const on = !!(mainCur && mainCur.id && mainCur.id === b.dataset.id);
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
    b.disabled = mainLocked() && !on;
  });
}
function setMainFromTask(t) { return saveMain({ day: localDay(), id: String(t.id), content: t.content, done: false }); }

async function createMain(text) {
  const content = text.trim();
  if (!content || mainLocked()) return;
  setMainMsg("");
  let id = null;
  if (S.tasks.token) {
    try {
      const r = await tdFetch("/tasks", S.tasks.token, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, due_string: "today", priority: 4 }),
      });
      id = r && r.id ? String(r.id) : null;
    } catch (e) { setMainMsg("In Todoist konnte die Aufgabe nicht angelegt werden. Sie bleibt nur hier gespeichert."); }
  }
  await saveMain({ day: localDay(), id, content, done: false });
  if (id && typeof loadTasks === "function") loadTasks(S);
}

/* Kreis zum Abhaken mit dem Text der Hauptaufgabe, auf der Startseite und im Fokusmodus */
function mainRow() {
  const row = el("div", "main-row" + (mainCur.done ? " done" : ""));
  const chk = el("button", "check big"); chk.disabled = mainCur.done; chk.type = "button";
  chk.title = "Erledigt"; chk.setAttribute("aria-label", `${mainCur.content}: erledigt`);
  chk.addEventListener("click", () => completeMain());
  row.append(chk, el("h1", "main-text", mainCur.content));
  return row;
}
function mainForm(id, placeholder) {
  const f = el("form", "main-form");
  const i = document.createElement("input");
  if (id) i.id = id;
  i.type = "text"; i.placeholder = placeholder; i.maxLength = 200; i.autocomplete = "off"; i.setAttribute("aria-label", "Aufgabe des Tages");
  f.append(i);
  f.addEventListener("submit", (e) => { e.preventDefault(); createMain(i.value); });
  return f;
}

function renderMain() {
  const box = $("main-body");
  box.textContent = "";
  if (!mainCur) {
    const now = new Date(), tz = S.clock.tz;
    box.append(el("div", "greeting", greetingFor(hourIn(now, tz), dayIn(now, tz), S.general.name)), mainForm("main-input", "Was ist heute das Wichtigste?"));
    return;
  }
  const row = mainRow();
  if (!mainLocked()) {
    const change = el("button", "ibtn quiet"); change.type = "button"; setIcon(change, "edit", "Andere Aufgabe wählen");
    change.addEventListener("click", async () => { await saveMain(null); $("main-input").focus(); });
    row.append(change);
  }
  box.append(row);
}

onRender(async () => { await loadMain(); renderMain(); markStars(); }, { on: ["general"] });
/* In einem anderen Tab geändert: übernehmen. Eigene Änderungen sind schon angezeigt. */
onStorage(["mainTask"], async () => {
  const before = JSON.stringify(mainCur);
  await loadMain();
  if (JSON.stringify(mainCur) !== before) showMain();
});
/* Tageswechsel bei offenem Tab, auch nach Standby über Nacht */
let mainDay = localDay();
onTick(async () => {
  if (localDay() === mainDay) return;
  mainDay = localDay();
  await loadMain(); showMain();
});
