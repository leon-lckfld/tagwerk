/* Aufklappbare Bereiche über der unteren Leiste: Aufgaben und Fokus-Timer. Es ist höchstens einer offen. */
let openPanel = "";
const PANELS = { tasks: ["tasks", "dock-tasks"], focus: ["focus", "dock-focus"] };

function showPanel(name) {
  openPanel = name;
  for (const [k, [panel, btn]] of Object.entries(PANELS)) {
    $(panel).hidden = k !== name;
    $(btn).setAttribute("aria-expanded", String(k === name));
  }
  if (typeof renderDayline === "function") renderDayline(); // Plan auf der Tageslinie
}
for (const [k, [, btn]] of Object.entries(PANELS)) $(btn).addEventListener("click", () => showPanel(openPanel === k ? "" : k));

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
  if (dlOpen) { toggleEvent(dlOpen); return; }
  if (!openPanel) return;
  const btn = $(PANELS[openPanel][1]);
  showPanel(""); btn.focus();
});
