/* Fokus-Widget (linke Spalte): Planer (Ruhezustand) und laufender Timer (hervorgehoben) */
let pomo = null;

const pomoSend = (action) => chrome.runtime.sendMessage({ type: "pomo", action, i: pomo && pomo.steps ? pomo.i : undefined });

/* Nach Standby oder Neustart kann der Alarm fehlen oder zu spät kommen. Dann stößt der Tab den Phasenwechsel an. */
let pomoNudged = 0;
function pomoNudge() {
  if (!pomoDue(pomo, Date.now()) || Date.now() - pomoNudged < 5000) return;
  pomoNudged = Date.now();
  pomoSend("check").catch(() => {});
}
const mmss = (ms) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

function stepLeftMs(st) { return st.running ? Math.max(0, st.endsAt - Date.now()) : (st.left || 0); }

function renderPlanner() {
  const f = S.focus;
  const box = $("focus-idle");
  box.innerHTML = "";
  const mode = el("div", "seg");
  for (const [v, t] of [["sessions", "Sessions"], ["total", "Gesamtzeit"]]) {
    const b = el("button", f.mode === v ? "on" : "", t);
    b.addEventListener("click", () => updateSettings((s) => { s.focus.mode = v; }).then(renderAll));
    mode.append(b);
  }
  const num = (label, key, min, max, unit) => {
    const w = el("label", "num");
    const i = document.createElement("input");
    i.type = "number"; i.min = min; i.max = max; i.value = f[key];
    i.addEventListener("change", async () => {
      const v = Math.min(max, Math.max(min, Math.round(Number(i.value) || min)));
      await updateSettings((s) => { s.focus[key] = v; });
      renderPlanner();
    });
    w.append(el("span", "", label), i, el("span", "unit", unit));
    return w;
  };
  const fields = el("div", "fields");
  if (f.mode === "sessions") fields.append(num("Sessions", "sessions", 1, 20, ""));
  else fields.append(num("Gesamt", "totalMin", 10, 720, "min"));
  fields.append(num("Fokus", "focusMin", 5, 120, "min"), num("Pause", "breakMin", 1, 60, "min"));
  const plan = buildPlan(f);
  const preview = el("div", "preview", describePlan(plan));
  const go = el("button", "primary f-go"); setIcon(go, "play", "Fokus starten"); go.append(el("span", "", "Start"));
  go.addEventListener("click", () => pomoSend("start"));
  box.append(mode, fields, preview);
  if (pomo && pomo.lastDone) {
    const d = pomo.lastDone;
    if (Date.now() - d.at < 6 * 3600 * 1000) box.append(el("div", "lastdone", `Zuletzt geschafft: ${d.sessions} Sessions, ${fmtMinutes(d.minutes)}`));
  }
  box.append(go);
  const free = $("freedom");
  free.hidden = !f.freedomUrl || !safeHttpUrl(f.freedomUrl);
  if (!free.hidden) { free.href = safeHttpUrl(f.freedomUrl); }
}

function updateRunning() {
  const w = $("focus");
  const st = pomo;
  const active = !!(st && st.steps);
  w.classList.toggle("active", active);
  w.classList.toggle("is-break", active && st.steps[st.i].type !== "focus");
  w.classList.toggle("paused", active && !st.running);
  $("focus-idle").hidden = active;
  $("focus-run").hidden = !active;
  if (!active) { document.title = "Tagwerk"; $("focus-mini").textContent = ""; return; }
  const step = st.steps[st.i];
  const left = stepLeftMs(st);
  const nSess = st.steps.filter((x) => x.type === "focus").length;
  const curSess = st.steps.slice(0, st.i + 1).filter((x) => x.type === "focus").length;
  const rest = st.steps.slice(st.i + 1).reduce((a, x) => a + x.min, 0) * 60000 + left;
  const label = step.type === "focus" ? `Fokus ${curSess} von ${nSess}` : step.type === "long" ? "Lange Pause" : "Kurze Pause";
  $("focus-label").textContent = label;
  $("focus-time").textContent = mmss(left);
  $("focus-total").textContent = `Noch ${fmtMinutes(Math.ceil(rest / 60000))} insgesamt`;
  $("focus-mini").textContent = mmss(left);
  setIcon($("focus-pp"), st.running ? "pause" : "play", st.running ? "Pause" : (st.fresh ? "Start" : "Weiter"));
  document.title = `${mmss(left)} ${step.type === "focus" ? "Fokus" : "Pause"} · Tagwerk`;
}

onRender(async () => {
  const { pomo: p } = await store.get("pomo");
  pomo = p || null;
  renderPlanner();
  updateRunning();
});

$("focus-pp").addEventListener("click", () => pomoSend(pomo && pomo.running ? "pause" : "resume"));
$("focus-skip").addEventListener("click", () => pomoSend("skip"));
$("focus-stop").addEventListener("click", () => pomoSend("stop"));

onStorage(["pomo"], (ch) => {
  pomo = ch.pomo.newValue || null;
  updateRunning();
  if (!pomo || !pomo.steps) renderPlanner();
});
onTick(() => { if (pomo && pomo.steps) { updateRunning(); pomoNudge(); } });
