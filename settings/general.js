/* Einstellungen, Reiter Allgemein, Tastenkürzel, Daten und Sync */

BUILD.general = function (b) {
  b.append(field("Dein Name (für die Begrüßung)", text("general.name", { placeholder: "z. B. Leon" })));
  b.append(section("Elemente anzeigen"));
  b.append(note("Eingeblendet: immer auf der Startseite. Versteckt: als Symbol am Bildschirmrand (Timer oben links, Spotify links, Aufgaben unten links, Notiz unten Mitte, Termine unten rechts, Wetter oben rechts, Countdowns rechts). Ein Klick blendet das Element neben dem Symbol ein und wieder aus, Esc blendet alles aus. Das Symbol erscheint, sobald das Element eingerichtet ist, z. B. ein Todoist-Token oder ein Kalender hinterlegt ist. Deaktiviert: ganz weg, auch ohne Symbol."));
  const grid = el("div", "modgrid");
  for (const [k, t] of MODULES) {
    const s = document.createElement("select");
    for (const [v, lbl] of [["shown", "Eingeblendet"], ["hidden", "Versteckt"], ["off", "Deaktiviert"]]) {
      const o = document.createElement("option"); o.value = v; o.textContent = lbl; s.append(o);
    }
    s.value = !D.modules[k] ? "off" : D.dock[k];
    s.addEventListener("change", () => {
      D.modules[k] = s.value !== "off";
      if (s.value !== "off") D.dock[k] = s.value;
    });
    const l = el("label", "modrow");
    const name = el("span", "modname");
    const icon = (DOCK_ITEMS.find((x) => x[0] === k) || [])[1];
    if (icon) name.append(ico(icon));
    name.append(el("span", "", t));
    l.append(name, s);
    grid.append(l);
  }
  b.append(grid);
  b.append(section("Einführung"));
  b.append(button("Einführung noch einmal öffnen", () => window.open(chrome.runtime.getURL("onboarding.html"), "_blank")));
  b.append(section("Updates"));
  b.append(check("general.updateCheck", "Einmal täglich bei GitHub nach einer neuen Version fragen"));
};


BUILD.shortcuts = function (b) {
  b.append(note("Klicke in ein Feld und drücke die gewünschte Taste oder Tastenkombination. Mit Entf oder Rücktaste leerst du das Feld. Die Kürzel gelten nur auf der Tagwerk-Seite. Einzelne Tasten wirken nur, wenn du gerade nicht in ein Textfeld tippst. Browser-Kürzel wie Strg+T lassen sich nicht überschreiben."));
  const labels = { focusToggle: "Fokus starten, pausieren, fortsetzen", settings: "Einstellungen öffnen", quickAdd: "Schnelleingabe für Aufgaben", note: "Notiz schreiben", mainTask: "Hauptaufgabe eingeben", stats: "Statistik öffnen" };
  for (const [k, t] of Object.entries(labels)) {
    const row = el("div", "sc-row");
    const i = document.createElement("input"); i.type = "text"; i.readOnly = true; i.className = "sc"; i.value = D.shortcuts[k] || "–";
    i.addEventListener("keydown", (e) => {
      e.preventDefault();
      if (e.key === "Tab") return;
      if (e.key === "Backspace" || e.key === "Delete") { D.shortcuts[k] = ""; i.value = "–"; return; }
      const c = comboFrom(e);
      if (c) { D.shortcuts[k] = c; i.value = c; }
    });
    row.append(el("label", "", t), i);
    b.append(row);
  }
  b.append(button("Standard wiederherstellen", () => { D.shortcuts = { ...DEFAULT_SETTINGS.shortcuts }; draw(); }));
};


BUILD.data = function (b) {
  const msg = el("div", "status big");
  /* Export */
  b.append(section("Einstellungen exportieren"));
  b.append(note("Die Datei enthält auch deine API-Schlüssel. Mit Passwort wird sie verschlüsselt (AES-256). Ohne Passwort liegen die Schlüssel im Klartext in der Datei."));
  const p1 = document.createElement("input"); p1.type = "password"; p1.placeholder = "Passwort (optional)"; p1.autocomplete = "new-password";
  const p2 = document.createElement("input"); p2.type = "password"; p2.placeholder = "Passwort wiederholen"; p2.autocomplete = "new-password";
  b.append(field("Passwort", p1), field("Wiederholen", p2));
  b.append(button("Exportieren", async () => {
    if (p1.value !== p2.value) { msg.textContent = "Die Passwörter stimmen nicht überein."; return; }
    if (!p1.value && !confirm("Ohne Passwort stehen deine API-Schlüssel unverschlüsselt in der Datei. Trotzdem exportieren?")) return;
    const cur = await loadSettings();
    const file = await vaultPack(cur, p1.value);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(file, null, 1)], { type: "application/json" }));
    a.download = `tagwerk-einstellungen-${localDay()}.json`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    msg.textContent = p1.value ? "Verschlüsselt exportiert." : "Exportiert (ohne Passwort).";
  }, "primary"));

  /* Import */
  b.append(section("Einstellungen importieren"));
  b.append(note("Ersetzt die aktuellen Einstellungen komplett. Dateien älterer Versionen werden automatisch umgewandelt."));
  const file = document.createElement("input"); file.type = "file"; file.accept = ".json,application/json";
  const ipw = document.createElement("input"); ipw.type = "password"; ipw.placeholder = "Passwort der Datei"; ipw.autocomplete = "off";
  const pwf = field("Passwort", ipw); pwf.hidden = true;
  let parsed = null;
  file.addEventListener("change", async () => {
    msg.textContent = ""; parsed = null; pwf.hidden = true;
    if (!file.files[0]) return;
    try {
      parsed = JSON.parse(await file.files[0].text());
      const info = vaultInfo(parsed);
      if (!info.valid) { msg.textContent = "Das ist keine Tagwerk-Einstellungsdatei."; parsed = null; return; }
      pwf.hidden = !info.encrypted;
      msg.textContent = info.encrypted ? "Die Datei ist verschlüsselt. Bitte Passwort eingeben." : "Datei bereit zum Import.";
    } catch (e) { msg.textContent = "Die Datei konnte nicht gelesen werden."; }
  });
  b.append(field("Datei", file), pwf);
  b.append(button("Importieren", async () => {
    if (!parsed) { msg.textContent = "Bitte zuerst eine Datei wählen."; return; }
    try {
      const r = await vaultUnpack(parsed, ipw.value);
      await saveSettings(r.settings);
      if (typeof syncPushSoon === "function") syncPushSoon();
      msg.textContent = r.newer ? "Importiert. Die Datei war von einer neueren Version, unbekannte Teile wurden ignoriert." : "Importiert.";
      await renderAll(); D = await loadSettings(); D0 = structuredClone(D); draw();
    } catch (e) {
      msg.textContent = e.message === "PASSWORD_REQUIRED" ? "Bitte Passwort eingeben." : e.message === "WRONG_PASSWORD" ? "Falsches Passwort." : e.message;
    }
  }, "primary"));

  /* Tagwerk-Ordner */
  b.append(section("Tagwerk-Ordner auf deinem Computer"));
  const syncBox = el("div", "syncbox");
  b.append(syncBox);
  const drawSync = async () => {
    syncBox.innerHTML = "";
    const i = await ddInfo();
    syncBox.append(note("Tagwerk legt Einstellungen und Fokus-Statistik verschlüsselt in einem Ordner auf deinem Computer ab, zum Beispiel unter Dokumente. Bei einer neuen Version oder in einem neuen Browser-Profil holst du alles dort wieder ab, ohne Export und Import."));
    syncBox.append(note("Wichtig: Das ist kein Konto und kein Passwort für einen Dienst. Es ist nur der Schlüssel, der die Dateien in diesem Ordner verschlüsselt. Es bleibt auf deinem Computer, und wir können es nicht zurücksetzen. Wenn du es vergisst, sind die Dateien nicht mehr lesbar."));
    if (!i.supported) {
      syncBox.append(note("Dein Browser blockiert den Ordnerzugriff. Brave tut das standardmäßig. Öffne brave://flags, aktiviere File System Access API und starte Brave neu. Bis dahin helfen Export und Import."));
      return;
    }
    if (i.connected) {
      syncBox.append(el("div", "status", `Verbunden mit dem Ordner ${i.name}. ${i.status ? i.status.msg : ""}`));
      const row = el("div", "inline");
      row.append(
        button("Jetzt abgleichen", async () => { const r = await ddSyncNow(true); await drawSync(); if (r === "pulled") { await renderAll(); D = await loadSettings(); D0 = structuredClone(D); } }),
        button("Trennen", async () => { await ddDisconnect(); drawSync(); renderSyncHint(); }));
      syncBox.append(row);
    } else {
      const sp = document.createElement("input"); sp.type = "password"; sp.placeholder = "Passwort für die Dateien im Ordner"; sp.autocomplete = "new-password";
      syncBox.append(field("Verschlüsselungs-Passwort", sp));
      const row = el("div", "inline");
      row.append(button("Ordner wählen und verbinden", async () => {
        try {
          msg.textContent = "";
          const r = await ddConnect(sp.value);
          await renderAll(); D = await loadSettings(); D0 = structuredClone(D); await drawSync();
          msg.textContent = r === "existing" ? "Vorhandene Dateien gefunden und übernommen." : "Ordner verbunden. Die Dateien wurden angelegt.";
        } catch (e) { if (e.name !== "AbortError") msg.textContent = e.message; }
      }, "primary"));
      syncBox.append(row);
      syncBox.append(note("Tipp: Lege im Ordner Dokumente einen Ordner namens Tagwerk an und wähle ihn aus."));
    }
  };
  drawSync();

  /* Zurücksetzen */
  b.append(section("Zurücksetzen"));
  b.append(button("Alle Einstellungen löschen", async () => {
    if (!confirm("Wirklich alle Einstellungen löschen? Exportiere sie vorher, wenn du sie noch brauchst.")) return;
    await chrome.storage.local.clear();
    location.reload();
  }, "danger"));
  b.append(msg);
};

