/* Fokusmodus: ruhige Ansicht, solange eine Fokus-Session läuft. Bild und Tageslinie bleiben sichtbar, der Rest tritt zurück. */
let fmHidden = false, fmWasActive = false, fmSig = "";
const FM_C = 2 * Math.PI * 150;

function fmOn() { return !!(S && S.focus.focusMode && pomo && pomo.steps && !fmHidden); }

function fmRenderTask() {
  const box = $("fm-task");
  box.textContent = "";
  if (mainCur && !mainCur.done) box.append(mainRow());
  else {
    const open = tdLast.filter((t) => !mainCur || String(t.id) !== mainCur.id).slice(0, 4);
    if (open.length) {
      const ul = el("ul", "fm-pick");
      for (const t of open) {
        const li = el("li"), b = el("button", "", t.content); b.type = "button"; b.title = "In den Fokus nehmen";
        b.addEventListener("click", () => setMainFromTask(t));
        li.append(b); ul.append(li);
      }
      box.append(ul);
    }
    box.append(mainForm("", mainCur ? "Geschafft. Was kommt als Nächstes?" : "Woran arbeitest du?"));
  }
  if (mainMsg) box.append(el("div", "status", mainMsg));
}

/* Ein Punkt je Session: voll = vorbei, halb = läuft, leer = kommt noch. Bei vielen Sessions als Text. */
function fmRenderDots(v) {
  const box = $("fm-dots");
  const label = v.isBreak ? v.pause : `Session ${v.curSess} von ${v.nSess}`;
  box.setAttribute("aria-label", label);
  if (v.isBreak || v.nSess > 12) { box.textContent = label; return; }
  box.replaceChildren(...Array.from({ length: v.nSess }, (_, i) => el("i", i + 1 < v.curSess ? "done" : i + 1 === v.curSess ? "now" : "")));
}

function fmTick() {
  const active = !!(pomo && pomo.steps);
  if (active && !fmWasActive) fmHidden = false;
  fmWasActive = active;
  const on = fmOn();
  if ($("fm").hidden === on) {
    $("fm").hidden = !on;
    document.body.classList.toggle("fm-open", on);
    if (on) showPanel("");
    fmSig = "";
  }
  $("focus-expand").hidden = !(active && S && S.focus.focusMode && fmHidden);
  if (!on) return;
  const v = pomoView(pomo), total = v.step.min * 60000;
  $("fm").classList.toggle("is-break", v.isBreak);
  $("fm").classList.toggle("paused", !pomo.running);
  $("fm-time").textContent = mmss(v.left);
  setIcon($("fm-pp"), v.ppIcon, v.ppTitle);
  $("fm-arc").style.strokeDashoffset = String(FM_C * (1 - Math.min(1, Math.max(0, v.left / total))));
  $("fm-breath").hidden = S.focus.breathing === "off";
  const sig = JSON.stringify([pomo.i, mainCur, mainMsg, tdLast.map((t) => t.id)]);
  if (sig !== fmSig && !document.querySelector("#fm-task input:focus")) { fmSig = sig; fmRenderDots(v); fmRenderTask(); }
}
function fmRefresh() { fmSig = ""; if (S) fmTick(); }

$("fm-pp").addEventListener("click", () => pomoSend(pomo && pomo.running ? "pause" : "resume"));
$("fm-skip").addEventListener("click", () => pomoSend("skip"));
$("fm-stop").addEventListener("click", () => pomoSend("stop"));
$("fm-min").addEventListener("click", () => { fmHidden = true; fmTick(); });
$("focus-expand").addEventListener("click", () => { fmHidden = false; fmRefresh(); });
$("fm-breath").addEventListener("click", () => breathOpen());

onRender(() => fmRefresh(), { on: ["focus"] });
onStorage(["pomo"], () => { fmRefresh(); renderMain(); markStars(); });
onTick(fmTick);
