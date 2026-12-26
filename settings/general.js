/* Einstellungen, Bereich Allgemein: Name, Tastenkürzel, Daten, Updates */
function shortcutRow(key, label) {
  const show = (v) => v || "keine";
  const i = input("text", show(S.shortcuts[key])); i.readOnly = true; i.className = "key";
  i.title = "Klicken und Taste drücken, Entf zum Leeren";
  i.addEventListener("keydown", (e) => {
    if (e.key === "Tab" || e.key === "Escape") return;
    e.preventDefault();
    const v = e.key === "Backspace" || e.key === "Delete" ? "" : comboFrom(e);
    if (!v && !["Backspace", "Delete"].includes(e.key)) return;
    i.value = show(v);
    commit(`shortcuts.${key}`, v);
  });
  return row(label, i);
}

/* Nach Import oder Abgleich: Seite und Leiste mit dem neuen Stand zeichnen */
async function settingsReplaced() { await renderAll(false); drawSettings(true); }

function exportForm() {
  const p1 = input("password", "", "Passwort (optional)"), p2 = input("password", "", "Passwort wiederholen");
  const box = el("div", "stack");
  box.append(note("Die Datei enthält deine Zugänge. Mit Passwort wird sie verschlüsselt."), p1, p2, button("Datei speichern", async () => {
    if (p1.value !== p2.value) { say("Die Passwörter stimmen nicht überein."); return; }
    if (!p1.value && !confirm("Ohne Passwort stehen deine Zugänge unverschlüsselt in der Datei. Trotzdem exportieren?")) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(await vaultPack(await loadSettings(), p1.value), null, 1)], { type: "application/json" }));
    a.download = `tagwerk-einstellungen-${localDay()}.json`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    say(p1.value ? "Verschlüsselt exportiert." : "Ohne Passwort exportiert.");
  }, "btn primary"));
  return box;
}

function importForm() {
  const file = input("file"), pw = input("password", "", "Passwort der Datei"), box = el("div", "stack");
  file.accept = ".json,application/json"; file.setAttribute("aria-label", "Einstellungsdatei"); pw.hidden = true;
  let parsed = null;
  file.addEventListener("change", async () => {
    say(""); parsed = null; pw.hidden = true;
    if (!file.files[0]) return;
    try {
      const data = JSON.parse(await file.files[0].text()), info = vaultInfo(data);
      if (!info.valid) { say("Das ist keine Tagwerk-Einstellungsdatei."); return; }
      parsed = data; pw.hidden = !info.encrypted;
      if (info.encrypted) { say("Die Datei ist verschlüsselt. Bitte Passwort eingeben."); pw.focus(); }
    } catch (e) { say("Die Datei konnte nicht gelesen werden."); }
  });
  box.append(note("Ersetzt alle aktuellen Einstellungen."), file, pw, button("Übernehmen", async () => {
    if (!parsed) { say("Bitte zuerst eine Datei wählen."); return; }
    try {
      const r = await vaultUnpack(parsed, pw.value);
      await saveSettings(r.settings);
      syncPushSoon();
      await settingsReplaced();
      say(r.newer ? "Importiert. Die Datei stammt aus einer neueren Version, Unbekanntes wurde ausgelassen." : "Importiert.");
    } catch (e) { say(e.message === "PASSWORD_REQUIRED" ? "Bitte Passwort eingeben." : e.message === "WRONG_PASSWORD" ? "Falsches Passwort." : e.message); }
  }, "btn primary"));
  return box;
}

function folderBox() {
  const wrap = el("div");
  const draw = async () => {
    const i = await ddInfo();
    const head = (sub) => { const r = el("div", "row"), t = el("span"); t.append(el("span", "", "Tagwerk-Ordner"), el("div", "sub", sub)); r.append(t); return r; };
    if (!i.supported) {
      wrap.replaceChildren(head("Vom Browser gesperrt"), note("In Brave öffnest du brave://flags, aktivierst File System Access API und startest neu. Bis dahin helfen Export und Import."));
      return;
    }
    if (i.connected) {
      wrap.replaceChildren(head(`${i.name}. ${i.status ? i.status.msg : ""}`), btns(
        button("Abgleichen", async () => { const r = await ddSyncNow(true); if (r === "pulled") await settingsReplaced(); else draw(); renderSyncHint(); }),
        button("Trennen", async () => { await ddDisconnect(); draw(); renderSyncHint(); })));
      return;
    }
    const r = head("Verschlüsselt auf deinem Computer"), form = el("div", "stack"), pw = input("password", "", "Passwort für die Dateien");
    form.hidden = true;
    form.append(note("Lege zum Beispiel unter Dokumente einen Ordner Tagwerk an. Das Passwort verschlüsselt nur die Dateien darin. Niemand kann es zurücksetzen."), pw,
      button("Ordner wählen", async () => {
        say("");
        try {
          const got = await ddConnect(pw.value);
          await settingsReplaced(); renderSyncHint();
          say(got === "existing" ? "Vorhandene Dateien übernommen." : "Ordner verbunden.");
        } catch (e) { if (e.name !== "AbortError") say(e.message); }
      }, "btn primary"));
    r.append(button("Verbinden", () => { form.hidden = !form.hidden; if (!form.hidden) pw.focus(); }));
    wrap.replaceChildren(r, form);
  };
  draw();
  return wrap;
}

BUILD.general = function () {
  const slot = el("div");
  const open = (id, make) => () => { say(""); if (slot.dataset.id === id) { slot.dataset.id = ""; slot.textContent = ""; return; } slot.dataset.id = id; slot.replaceChildren(make()); };
  const keys = { focusToggle: "Fokus starten oder pausieren", quickAdd: "Neue Aufgabe", mainTask: "Aufgabe des Tages", stats: "Statistik", settings: "Einstellungen" };
  return [
    section("Du", text("general.name", "Name", { width: 170 })),
    section("Tastenkürzel", ...Object.entries(keys).map(([k, t]) => shortcutRow(k, t)),
      button("Standard wiederherstellen", async () => { await commit("shortcuts", { ...DEFAULT_SETTINGS.shortcuts }); drawSettings(true); }, "link")),
    section("Deine Daten", folderBox(), btns(button("Exportieren", open("export", exportForm)), button("Importieren", open("import", importForm))), slot),
    section("Tagwerk", btns(
      button("Einführung öffnen", () => window.open(chrome.runtime.getURL("onboarding.html"), "_blank"), "link"),
      button("Alles zurücksetzen", async () => {
        if (!confirm("Wirklich alle Einstellungen und die Statistik dieses Profils löschen? Exportiere die Einstellungen vorher, wenn du sie noch brauchst.")) return;
        await ddDisconnect(); // sonst holt der Abgleich alles aus dem Ordner zurück. Die Dateien dort bleiben liegen
        await store.clear();
        location.reload();
      }, "link"))),
  ];
};
