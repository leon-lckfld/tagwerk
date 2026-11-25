/* Tastenkürzel auf der Neuer-Tab-Seite. Einzelne Tasten wirken nur, wenn du gerade nicht in einem Feld tippst. */
function comboFrom(e) {
  let k;
  if (/^Key[A-Z]$/.test(e.code)) k = e.code.slice(3);
  else if (/^Digit\d$/.test(e.code)) k = e.code.slice(5);
  else if (e.key === " ") k = "Space";
  else if (e.key.length === 1) k = e.key.toUpperCase();
  else k = e.key;
  if (["Control", "Alt", "Shift", "Meta"].includes(k)) return "";
  const parts = [];
  if (e.ctrlKey) parts.push("Ctrl");
  if (e.altKey) parts.push("Alt");
  if (e.shiftKey && !(e.key.length === 1 && !/[A-Za-z0-9]/.test(e.key))) parts.push("Shift");
  if (e.metaKey) parts.push("Meta");
  parts.push(k);
  return parts.join("+");
}

const SHORTCUT_ACTIONS = {
  focusToggle: () => {
    if (!pomo || !pomo.steps) return pomoSend("start");
    return pomoSend(pomo.running ? "pause" : "resume");
  },
  settings: () => openSettings(),
  quickAdd: () => { peekModule("tasks", true); uncollapse("tasks"); const i = $("qa-input"); if (!$("qa-form").hidden) i.focus(); },
  note: () => { peekModule("notes", true); uncollapse("notes"); setNoteView("edit"); $("note-text").focus(); },
  mainTask: () => { peekModule("main", true); const i = $("main-input"); if (i) i.focus(); },
  stats: () => showStats(),
};
function uncollapse(key) {
  if (uiState.collapsed[key]) { uiState.collapsed[key] = false; store.set({ ui: uiState }); applyCollapse(); }
}

document.addEventListener("keydown", (e) => {
  if (!S || e.isComposing || e.repeat) return;
  if ($("settings").open || $("stats").open) return;
  const combo = comboFrom(e);
  if (!combo) return;
  const t = e.target;
  const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  const hasMod = e.ctrlKey || e.altKey || e.metaKey;
  if (typing && !hasMod) return;
  for (const [action, keys] of Object.entries(S.shortcuts)) {
    if (keys && keys.toLowerCase() === combo.toLowerCase() && SHORTCUT_ACTIONS[action]) {
      e.preventDefault();
      SHORTCUT_ACTIONS[action]();
      return;
    }
  }
});
