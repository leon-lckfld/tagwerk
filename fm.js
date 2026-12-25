/* Fokusmodus: ruhige Vollbild-Ansicht, solange eine Fokus-Session läuft */
let fmHidden = false, fmWasActive = false, fmSig = "", fmEvMin = -1;
let fmDay = { sessions: 0, minutes: 0, done: [] };
const FM_R = 148, FM_C = 2 * Math.PI * FM_R;

function fmOn() { return !!(S && S.focus && S.focus.focusMode && pomo && pomo.steps && !fmHidden); }

async function fmLoadDay() {
  const day = localDay();
  const { focusLog = {}, doneLog = {}, statsOthers = {} } = await store.get(["focusLog", "doneLog", "statsOthers"]);
  const a = focusLog[day] || { s: 0, m: 0 }, b = ((statsOthers.log || {})[day]) || { s: 0, m: 0 };
  const done = [...(doneLog[day] || []), ...(((statsOthers.done || {})[day]) || [])];
  fmDay = { sessions: a.s + b.s, minutes: a.m + b.m, done };
  fmRefresh();
}

function fmNextEvent() {
  const now = Date.now();
  const list = (typeof evAll !== "undefined" ? evAll : []).filter((e) => !e.allDay && e.end > now).sort((x, y) => x.start - y.start);
  return list[0] || null;
}
function fmRenderEvent() {
  const box = $("fm-ev");
  box.textContent = "";
  const e = fmNextEvent();
  if (!e) { box.hidden = true; return; }
  box.hidden = false;
  const t = hhmm;
  const mins = Math.round((e.start - Date.now()) / 60000);
  box.append(el("div", "fm-h", e.start <= Date.now() ? "Läuft gerade" : "Nächster Termin"));
  const row = el("div", "fm-evrow" + (mins >= 0 && mins <= 10 ? " soon" : ""));
  row.style.setProperty("--cal", e.color || "var(--accent)");
  row.append(el("b", "", e.title), el("span", "", e.start <= Date.now() ? `bis ${t(e.end)}` : `${t(e.start)} Uhr, in ${mins < 60 ? mins + " min" : fmtMinutes(mins)}`));
  box.append(row);
}

function fmRenderDay() {
  const box = $("fm-daybody");
  box.textContent = "";
  box.append(el("div", "fm-stat", `${fmDay.sessions} ${fmDay.sessions === 1 ? "Session" : "Sessions"} · ${fmtMinutes(fmDay.minutes)} Fokus`));
  if (!fmDay.done.length) { box.append(el("div", "muted", "Noch nichts abgehakt.")); return; }
  const ul = el("ul", "fm-done");
  for (const t of fmDay.done.slice(-6).reverse()) ul.append(el("li", "", t));
  box.append(ul);
  if (fmDay.done.length > 6) box.append(el("div", "muted", `und ${fmDay.done.length - 6} weitere`));
}

function fmRenderTask() {
  const box = $("fm-task");
  box.textContent = "";
  if (mainCur && !mainCur.done) {
    box.append(el("div", "fm-h", "Deine Aufgabe"));
    const row = el("div", "main-row");
    const chk = el("button", "check big"); chk.title = "Erledigt";
    chk.addEventListener("click", () => completeMain());
    row.append(chk, el("div", "main-text", mainCur.content));
    box.append(row);
    if (S.focus.lockTask) box.append(el("div", "muted", "Haken setzen, dann wählst du die nächste."));
    if (mainMsg) box.append(el("div", "status", mainMsg));
    return;
  }
  box.append(el("div", "fm-h", mainCur && mainCur.done ? "Geschafft. Was kommt als Nächstes?" : "Woran arbeitest du in dieser Session?"));
  const open = tdLast.filter((t) => !mainCur || String(t.id) !== mainCur.id).slice(0, 6);
  if (open.length) {
    const ul = el("ul", "fm-pick");
    for (const t of open) {
      const li = el("li"), b = el("button", "", t.content); b.title = "In den Fokus nehmen";
      b.addEventListener("click", () => setMainFromTask(t));
      li.append(b); ul.append(li);
    }
    box.append(ul);
  }
  const f = el("form", "main-form");
  const i = document.createElement("input"); i.type = "text"; i.maxLength = 200; i.autocomplete = "off"; i.placeholder = "Oder etwas Neues eintippen";
  const b = el("button", "primary icon-only"); b.type = "submit"; setIcon(b, "check", "Als Aufgabe setzen");
  f.append(i, b);
  if (mainMsg) box.append(el("div", "status", mainMsg));
  f.addEventListener("submit", (e) => { e.preventDefault(); createMain(i.value); });
  box.append(f);
}

function fmTick() {
  const active = !!(pomo && pomo.steps);
  if (active && !fmWasActive) fmHidden = false;
  fmWasActive = active;
  const on = fmOn();
  $("fm").hidden = !on;
  document.body.classList.toggle("fm-open", on);
  $("focus-expand").hidden = !(active && S && S.focus.focusMode && fmHidden);
  if (!on) return;
  const st = pomo, step = st.steps[st.i], left = stepLeftMs(st), total = step.min * 60000;
  const nSess = st.steps.filter((x) => x.type === "focus").length;
  const curSess = st.steps.slice(0, st.i + 1).filter((x) => x.type === "focus").length;
  const rest = st.steps.slice(st.i + 1).reduce((a, x) => a + x.min, 0) * 60000 + left;
  $("fm").classList.toggle("is-break", step.type !== "focus");
  $("fm").classList.toggle("paused", !st.running);
  $("fm-label").textContent = step.type === "focus" ? `Fokus ${curSess} von ${nSess}` : step.type === "long" ? "Lange Pause" : "Kurze Pause";
  $("fm-time").textContent = mmss(left);
  $("fm-total").textContent = `Noch ${fmtMinutes(Math.ceil(rest / 60000))} insgesamt`;
  setIcon($("fm-pp"), st.running ? "pause" : "play", st.running ? "Pause" : (st.fresh ? "Start" : "Weiter"));
  const frac = total > 0 ? Math.min(1, Math.max(0, left / total)) : 0;
  $("fm-arc").style.strokeDashoffset = String(FM_C * (1 - frac));
  $("fm-breath").hidden = S.focus.breathing === "off";
  const min = Math.floor(Date.now() / 60000);
  if (min !== fmEvMin) { fmEvMin = min; fmRenderEvent(); }
  const sig = JSON.stringify([st.i, mainCur, mainMsg, mainLocked(), tdLast.map((t) => t.id), fmDay]);
  if (sig !== fmSig && !document.querySelector("#fm-task input:focus")) {
    fmSig = sig; fmRenderTask(); fmRenderDay();
  }
}
function fmRefresh() { fmSig = ""; fmEvMin = -1; if (S) fmTick(); }

$("fm-pp").addEventListener("click", () => pomoSend(pomo && pomo.running ? "pause" : "resume"));
$("fm-skip").addEventListener("click", () => pomoSend("skip"));
$("fm-stop").addEventListener("click", () => pomoSend("stop"));
$("fm-min").addEventListener("click", () => { fmHidden = true; fmTick(); });
$("focus-expand").addEventListener("click", () => { fmHidden = false; fmRefresh(); });
$("fm-breath").addEventListener("click", () => breathOpen());

onRender(async () => { await fmLoadDay(); });
onStorage(["focusLog", "doneLog", "statsOthers"], () => fmLoadDay());
onStorage(["pomo"], () => { fmRefresh(); if (typeof renderMain === "function") { renderMain(); markStars(); } });
onTick(fmTick);
