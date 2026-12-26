/* Atempause: eine Minute ruhig atmen, 4 Sekunden ein, 6 Sekunden aus */
let breathRun = 0;
const BREATH_CYCLES = 6;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function breathOpen() {
  const d = $("breath");
  $("breath-ask").hidden = false; $("breath-go").hidden = true;
  $("breath-text").textContent = ""; $("breath-orb").style.transition = "none"; $("breath-orb").style.transform = "scale(1)";
  if (!d.open) d.showModal();
}
async function breathStart() {
  const id = ++breathRun, orb = $("breath-orb"), txt = $("breath-text"), cnt = $("breath-count");
  $("breath-ask").hidden = true; $("breath-go").hidden = false;
  for (let n = 1; n <= BREATH_CYCLES; n++) {
    if (id !== breathRun) return;
    cnt.textContent = `${n} von ${BREATH_CYCLES}`;
    txt.textContent = "Einatmen"; orb.style.transition = "transform 4s ease-in-out"; orb.style.transform = "scale(1.7)";
    await sleep(4000); if (id !== breathRun) return;
    txt.textContent = "Ausatmen"; orb.style.transition = "transform 6s ease-in-out"; orb.style.transform = "scale(1)";
    await sleep(6000);
  }
  if (id !== breathRun) return;
  txt.textContent = "Gut so."; cnt.textContent = "";
  await sleep(1500);
  if (id === breathRun) $("breath").close();
}
function breathClose() { breathRun++; if ($("breath").open) $("breath").close(); }

$("breath-yes").addEventListener("click", breathStart);
$("breath-no").addEventListener("click", breathClose);
$("breath-stop").addEventListener("click", breathClose);
$("breath").addEventListener("close", () => { breathRun++; });
$("focus-breath").addEventListener("click", breathOpen);
onRender((s) => { $("focus-breath").hidden = s.focus.breathing === "off"; }, { on: ["focus"] });

/* Nach einer Fokus-Session vorschlagen, wenn die Seite offen ist */
onStorage(["pomo"], (ch) => {
  if (!S || S.focus.breathing !== "suggest") return;
  const o = ch.pomo.oldValue, n = ch.pomo.newValue;
  if (!o || !o.steps || o.steps[o.i].type !== "focus") return;
  const toBreak = n && n.steps && n.i > o.i && n.steps[n.i].type !== "focus";
  const finished = (!n || !n.steps) && n && n.lastDone && Date.now() - n.lastDone.at < 15000;
  if (toBreak || finished) breathOpen();
});
