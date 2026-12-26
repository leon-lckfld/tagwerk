/* Fokus-Timer (aufklappbar unten rechts): Planung vor dem Start und laufender Timer */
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

/* Anzeigetexte einer laufenden Sitzung, auch für den Fokusmodus */
function pomoView(st) {
  const step = st.steps[st.i], focus = (list) => list.filter((x) => x.type === "focus").length;
  return {
    step, left: stepLeftMs(st), isBreak: step.type !== "focus",
    nSess: focus(st.steps), curSess: focus(st.steps.slice(0, st.i + 1)),
    pause: step.type === "long" ? "Lange Pause" : "Pause",
    ppIcon: st.running ? "pause" : "play", ppTitle: st.running ? "Pause" : st.fresh ? "Start" : "Weiter",
  };
}

function renderPlanner() {
  const f = S.focus;
  const box = $("focus-idle");
  const num = (label, key, min, max) => {
    const w = el("label", "num", label);
    const i = document.createElement("input");
    i.type = "number"; i.min = min; i.max = max; i.value = f[key];
    i.addEventListener("change", async () => {
      const v = Math.min(max, Math.max(min, Math.round(Number(i.value) || min)));
      i.value = v;
      await updateSettings((s) => { s.focus[key] = v; });
      renderEnd(); renderDayline();
    });
    w.append(i);
    return w;
  };
  const fields = el("div", "fields");
  fields.append(f.mode === "sessions" ? num("Sessions", "sessions", 1, 20) : num("Minuten", "totalMin", 10, 720),
    num("Fokus", "focusMin", 5, 120), num("Pause", "breakMin", 1, 60));
  const go = el("button", "primary f-go", "Starten"); go.type = "button";
  go.addEventListener("click", () => pomoSend("start"));
  box.replaceChildren(fields, go);
  renderEnd();
  const free = $("freedom"), url = safeHttpUrl(f.freedomUrl);
  free.hidden = !url;
  if (url) free.href = url;
}

/* Voraussichtliches Ende, vor dem Start und während der Sitzung */
function renderEnd() {
  if (!S) return;
  const steps = pomo && pomo.steps ? pomo.steps.slice(pomo.i + 1) : buildPlan(S.focus).steps;
  const ms = steps.reduce((a, x) => a + x.min * 60000, 0) + (pomo && pomo.steps ? stepLeftMs(pomo) : 0);
  $("focus-end").textContent = `Fertig um ${hhmm(Date.now() + ms)}`;
}

function updateRunning() {
  const active = !!(pomo && pomo.steps);
  $("focus-idle").hidden = active;
  $("focus-run").hidden = !active;
  $("dock-focus").classList.toggle("active", active);
  $("focus").classList.toggle("is-break", active && pomoView(pomo).isBreak);
  if (!active) { document.title = "Tagwerk"; $("focus-mini").textContent = "Fokus"; return; }
  const v = pomoView(pomo), time = mmss(v.left);
  $("focus-label").textContent = v.isBreak ? v.pause : `Session ${v.curSess} von ${v.nSess}`;
  $("focus-time").textContent = time;
  $("focus-mini").textContent = v.isBreak ? `Pause ${time}` : time;
  setIcon($("focus-pp"), v.ppIcon, v.ppTitle);
  document.title = `${time} ${v.isBreak ? "Pause" : "Fokus"} · Tagwerk`;
}

onRender(async () => {
  const { pomo: p } = await store.get("pomo");
  pomo = p || null;
  renderPlanner();
  updateRunning();
}, { on: ["focus"] });

$("focus-pp").addEventListener("click", () => pomoSend(pomo && pomo.running ? "pause" : "resume"));
$("focus-skip").addEventListener("click", () => pomoSend("skip"));
$("focus-stop").addEventListener("click", () => pomoSend("stop"));

onStorage(["pomo"], (ch) => {
  pomo = ch.pomo.newValue || null;
  updateRunning();
  if (!pomo || !pomo.steps) renderPlanner();
});
onTick(() => {
  if (openPanel === "focus") renderEnd();
  if (pomo && pomo.steps) { updateRunning(); pomoNudge(); }
});
