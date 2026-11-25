/* Einstellungsdialog mit Reitern. Alle Änderungen liegen in einem Entwurf und werden erst mit "Speichern" übernommen. */
let D = null;          // Entwurf
let D0 = null;         // Stand beim Öffnen
let curTab = "general";
let projectList = null;

const getPath = (o, p) => p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
function setPath(o, p, v) { const ks = p.split("."); const last = ks.pop(); ks.reduce((a, k) => a[k], o)[last] = v; }

/* ---------- Bausteine ---------- */
function field(label, control, hint) {
  const w = el("div", "field");
  const l = el("label", "lbl", label);
  w.append(l, control);
  if (hint) w.append(el("div", "hint-text", hint));
  return w;
}
function text(path, o = {}) {
  const i = document.createElement("input");
  i.type = o.type || "text"; i.value = getPath(D, path) || "";
  if (o.placeholder) i.placeholder = o.placeholder;
  i.autocomplete = "off"; i.spellcheck = false;
  i.addEventListener("input", () => setPath(D, path, i.value));
  return i;
}
function number(path, min, max, after) {
  const i = document.createElement("input");
  i.type = "number"; i.min = min; i.max = max; i.value = getPath(D, path);
  i.addEventListener("input", () => {
    const n = Math.round(Number(i.value));
    if (Number.isFinite(n) && i.value !== "") setPath(D, path, Math.min(max, Math.max(min, n)));
    if (after) after();
  });
  i.addEventListener("blur", () => { i.value = getPath(D, path); });
  return i;
}
function check(path, label, after) {
  const l = el("label", "chk");
  const i = document.createElement("input");
  i.type = "checkbox"; i.checked = !!getPath(D, path);
  i.addEventListener("change", () => { setPath(D, path, i.checked); if (after) after(); });
  l.append(i, el("span", "", label));
  return l;
}
function select(path, options, after) {
  const s = document.createElement("select");
  for (const [v, t] of options) { const o = document.createElement("option"); o.value = v; o.textContent = t; s.append(o); }
  s.value = String(getPath(D, path));
  s.addEventListener("change", () => { const cur = getPath(D, path); setPath(D, path, typeof cur === "number" ? Number(s.value) : s.value); if (after) after(); });
  return s;
}
/* Mehrfachauswahl für Arrays. items = [[wert, beschriftung]] */
function multi(path, items) {
  const box = el("div", "checks");
  for (const [v, t] of items) {
    const l = el("label", "chk");
    const i = document.createElement("input");
    i.type = "checkbox"; i.checked = getPath(D, path).includes(v);
    i.addEventListener("change", () => {
      const arr = getPath(D, path).filter((x) => x !== v);
      if (i.checked) arr.push(v);
      setPath(D, path, arr);
    });
    l.append(i, el("span", "", t));
    box.append(l);
  }
  return box;
}
const section = (t) => el("h3", "sec", t);
const note = (t) => el("p", "hint-text", t);
function button(label, fn, cls = "") {
  const b = el("button", cls, label); b.type = "button"; b.addEventListener("click", fn); return b;
}

/* Liste mit Zeilen (Weltuhren, Kalender, Orte) */
function listEditor(path, max, makeRow, blank, addLabel) {
  const wrap = el("div", "list");
  const draw = () => {
    wrap.innerHTML = "";
    const arr = getPath(D, path);
    arr.forEach((item, idx) => {
      const row = el("div", "lrow");
      for (const c of makeRow(item, idx)) row.append(c);
      row.append(button("×", () => { arr.splice(idx, 1); draw(); }, "x"));
      wrap.append(row);
    });
    if (arr.length < max) wrap.append(button(addLabel, () => { arr.push(blank()); draw(); }, "add"));
  };
  draw();
  return wrap;
}
function rowInput(item, key, placeholder, cls = "") {
  const i = document.createElement("input");
  i.type = "text"; i.value = item[key] || ""; i.placeholder = placeholder; i.className = cls;
  i.autocomplete = "off"; i.spellcheck = false;
  i.addEventListener("input", () => { item[key] = i.value; });
  return i;
}

/* ---------- Reiter ---------- */
const TABS = [
  ["general", "Allgemein"], ["design", "Design"], ["clock", "Uhr"], ["tasks", "Aufgaben"], ["calendar", "Kalender"],
  ["weather", "Wetter"], ["focus", "Fokus und Sounds"], ["music", "Musik"], ["notes", "Notizen"], ["countdown", "Countdown"],
  ["background", "Hintergrund"], ["shortcuts", "Tastenkürzel"], ["data", "Daten und Sync"],
];
const MODULES = [["clock", "Uhr und Begrüßung"], ["main", "Hauptaufgabe des Tages"], ["countdown", "Countdowns"], ["tasks", "Aufgaben"], ["notes", "Notiz"], ["events", "Termine"], ["weather", "Wetter"], ["focus", "Fokus-Timer"], ["player", "Spotify-Player"]];
const tzList = () => { try { return Intl.supportedValuesOf("timeZone"); } catch (e) { return []; } };

const BUILD = {
  general(b) {
    b.append(field("Dein Name (für die Begrüßung)", text("general.name", { placeholder: "z. B. Leon" })));
    b.append(section("Elemente anzeigen"));
    b.append(note("Abgeschaltete Elemente verschwinden von der Startseite. Zum bloßen Einklappen nutzt du den kleinen Pfeil am jeweiligen Element."));
    const c = el("div", "checks");
    for (const [k, t] of MODULES) c.append(check(`modules.${k}`, t));
    b.append(c);
    b.append(section("Einführung"));
    b.append(button("Einführung noch einmal öffnen", () => window.open(chrome.runtime.getURL("onboarding.html"), "_blank")));
    b.append(section("Updates"));
    b.append(check("general.updateCheck", "Einmal täglich bei GitHub nach einer neuen Version fragen"));
  },

  design(b) {
    const live = () => applyTheme(D.appearance);
    b.append(section("Stil-Vorlagen"));
    b.append(note("Eine Vorlage setzt Farben, Schrift und die Auswahl der Elemente auf einmal. Deine Zugänge, Orte und Kalender bleiben unberührt. Du kannst danach alles einzeln ändern, und mit Abbrechen verwirfst du die Änderung."));
    for (const [id, p] of Object.entries(PERSONAS)) {
      const row = el("div", "persona");
      const tx = el("div", "pt"); tx.append(el("b", "", p.name), el("span", "", p.desc));
      row.append(tx, button("Übernehmen", () => { applyPersona(D, id); live(); draw(); }));
      b.append(row);
    }
    b.append(section("Farbthema"));
    const grid = el("div", "theme-grid");
    for (const id of THEME_IDS) {
      const th = id === "custom" ? { name: "Eigenes", vars: customVars(D.appearance.custom) } : THEMES[id];
      const card = el("button", "theme-card" + (D.appearance.theme === id ? " on" : "")); card.type = "button";
      const sw = el("div", "sw"); sw.style.background = th.vars["--bg"];
      for (const k of ["--fg", "--accent"]) { const i = document.createElement("i"); i.style.background = th.vars[k]; sw.append(i); }
      card.append(sw, el("div", "nm", th.name));
      card.addEventListener("click", () => { D.appearance.theme = id; live(); draw(); });
      grid.append(card);
    }
    b.append(grid);
    if (D.appearance.theme === "custom") {
      b.append(section("Eigene Farben"));
      const cols = el("div", "colors");
      for (const [k, t] of [["bg1", "Hintergrund oben"], ["bg2", "Hintergrund unten"], ["fg", "Textfarbe"], ["accent", "Akzentfarbe"]]) {
        const l = el("label", "", t); const i = document.createElement("input"); i.type = "color"; i.value = D.appearance.custom[k];
        i.addEventListener("input", () => { D.appearance.custom[k] = i.value; live(); });
        l.append(i); cols.append(l);
      }
      b.append(cols);
      b.append(field("Kartenstil", select("appearance.custom.tone", [["dark", "Dunkle Karten (für helle Schrift)"], ["light", "Helle Karten (für dunkle Schrift)"]], () => live())));
      b.append(note("Achte auf genug Kontrast zwischen Text und Hintergrund. Die Vorschau siehst du sofort hinter diesem Fenster."));
    }
    b.append(section("Schriftart"));
    b.append(field("Schrift", select("appearance.font", [["theme", "Passend zum Thema"], ...Object.entries(FONTS).map(([k, v]) => [k, v[1]])], live), "Es werden nur Schriften genutzt, die dein Computer ohnehin hat. Das Aussehen kann je nach System leicht abweichen."));
    b.append(note("Ohne Fotos: Schalte im Reiter Hintergrund Unsplash und das eigene Bild ab, dann zeigt Tagwerk nur das Farbthema."));
  },

  clock(b) {
    const dl = document.createElement("datalist"); dl.id = "tzlist";
    for (const z of tzList()) { const o = document.createElement("option"); o.value = z; dl.append(o); }
    b.append(dl);
    const tz = text("clock.tz", { placeholder: "leer = Zeitzone des Computers" });
    tz.setAttribute("list", "tzlist");
    b.append(field("Zeitzone der Hauptuhr", tz, "Beispiele: Europe/Berlin, Europe/Copenhagen, America/New_York"));
    const c = el("div", "checks");
    c.append(check("clock.hour24", "24-Stunden-Anzeige"), check("clock.seconds", "Sekunden anzeigen"), check("clock.date", "Datum anzeigen"));
    b.append(c);
    b.append(section("Weltuhren (bis zu 3)"));
    b.append(listEditor("clock.world", 3, (it) => {
      const z = rowInput(it, "tz", "Europe/London"); z.setAttribute("list", "tzlist");
      return [rowInput(it, "label", "Name, z. B. London"), z];
    }, () => ({ tz: "", label: "" }), "+ Weltuhr hinzufügen"));
  },

  tasks(b) {
    b.append(field("Todoist API-Token", text("tasks.token", { type: "password", placeholder: "Todoist, Einstellungen, Integrationen, Entwickler" })));
    b.append(section("Welche Aufgaben"));
    b.append(check("tasks.allOpen", "Alle offenen Aufgaben (ignoriert die Fälligkeit unten)"));
    b.append(field("Fälligkeit", multi("tasks.scopes", [["overdue", "Überfällig"], ["today", "Heute"], ["tomorrow", "Morgen"], ["week", "Nächste 7 Tage"], ["nodate", "Ohne Datum"]])));
    b.append(field("Prioritäten", multi("tasks.priorities", [[4, "P1 (dringend)"], [3, "P2"], [2, "P3"], [1, "P4 (keine)"]])));
    const pbox = el("div", "projbox");
    const drawProjects = () => {
      pbox.innerHTML = "";
      if (!projectList) { pbox.append(note("Nichts ausgewählt bedeutet: alle Projekte.")); return; }
      const sel = D.tasks.projects;
      for (const p of projectList) {
        const l = el("label", "chk");
        const i = document.createElement("input");
        i.type = "checkbox"; i.checked = sel.includes(p.id);
        i.addEventListener("change", () => { const a = D.tasks.projects.filter((x) => x !== p.id); if (i.checked) a.push(p.id); D.tasks.projects = a; });
        l.append(i, el("span", "", p.name));
        pbox.append(l);
      }
    };
    const msg = el("span", "status");
    const load = button("Projekte laden", async () => {
      if (!D.tasks.token) { msg.textContent = "Erst den Token eintragen."; return; }
      msg.textContent = "Lade …";
      try { projectList = await tdProjects(D.tasks.token, true); msg.textContent = ""; drawProjects(); }
      catch (e) { msg.textContent = "Konnte Projekte nicht laden."; }
    });
    const pf = field("Projekte (leer = alle)", pbox);
    pf.insertBefore(el("div", "inline", ""), pbox);
    pf.querySelector(".inline").append(load, msg);
    b.append(pf);
    drawProjects();
    b.append(section("Darstellung"));
    b.append(check("tasks.showProject", "Projektnamen anzeigen"));
    b.append(check("tasks.quickAdd", "Schnelleingabe über der Liste anzeigen"));
    b.append(field("Anzahl direkt sichtbarer Aufgaben", number("tasks.max", 1, 50)));
    b.append(field("Sortierung", select("tasks.sort", [["priority", "Nach Priorität"], ["date", "Nach Datum"]])));
  },

  calendar(b) {
    b.append(note("Eingetragen wird die geheime iCal-Adresse deines Kalenders (Endung .ics oder webcal://). Das funktioniert mit Google, Proton, Outlook, Nextcloud und jedem anderen Dienst mit iCal-Link. Tagwerk liest nur und schreibt nie etwas zurück. Beim Speichern fragt der Browser einmal nach dem Zugriff auf den Server des Links."));
    b.append(listEditor("calendar.sources", 5, (it) => [rowInput(it, "name", "Name"), rowInput(it, "url", "https://… oder webcal://…", "wide")], () => ({ name: "", url: "" }), "+ Kalender hinzufügen"));
    b.append(section("Darstellung"));
    b.append(check("calendar.hideAllDay", "Ganztägige Termine ausblenden"));
    b.append(field("Detailgrad", select("calendar.view", [["full", "Vollständig (alle Details)"], ["normal", "Normal (wichtigste Details)"], ["compact", "Kompakt (nur Titel und Zeit)"]])));
  },

  weather(b) {
    b.append(note("Bis zu drei Orte. Beim Speichern wird der Ort bei Open-Meteo gesucht. Ein Ortsname genügt, z. B. Kopenhagen."));
    b.append(check("weather.sun", "Sonnenaufgang und Sonnenuntergang anzeigen"));
    b.append(listEditor("weather.places", 3, (it) => [rowInput(it, "query", "Ort", "wide")], () => ({ query: "", name: "", lat: 0, lon: 0 }), "+ Ort hinzufügen"));
  },

  focus(b) {
    const prev = el("div", "plan-preview");
    const upd = () => { prev.textContent = describePlan(buildPlan(D.focus)); };
    b.append(field("Wie planst du?", select("focus.mode", [["sessions", "Anzahl der Sessions festlegen"], ["total", "Gesamtzeit festlegen"]], () => { draw(); })));
    const dyn = el("div", "dyn");
    const draw = () => {
      dyn.innerHTML = "";
      if (D.focus.mode === "sessions") dyn.append(field("Anzahl Sessions", number("focus.sessions", 1, 20, upd)));
      else dyn.append(field("Gesamtzeit in Minuten", number("focus.totalMin", 10, 720, upd)));
      upd();
    };
    b.append(dyn);
    b.append(field("Länge einer Session (Minuten)", number("focus.focusMin", 5, 120, upd)));
    b.append(field("Kurze Pause (Minuten)", number("focus.breakMin", 1, 60, upd)));
    b.append(field("Lange Pause (Minuten)", number("focus.longBreakMin", 1, 90, upd)));
    b.append(field("Lange Pause nach jeder … Session (0 = nie)", number("focus.longEvery", 0, 20, upd)));
    b.append(prev);
    b.append(note("Pausen gibt es nur zwischen den Sessions. Nach der letzten Session endet der Plan ohne Pause. Bei Gesamtzeit wird die letzte Session so gekürzt oder verlängert, dass die Summe stimmt."));
    draw();
    b.append(section("Ablauf"));
    b.append(check("focus.autoNext", "Nächsten Abschnitt automatisch starten"));
    b.append(check("focus.notify", "Benachrichtigung am Ende jedes Abschnitts"));
    b.append(section("Sounds"));
    const sounds = Object.entries(SOUND_LABELS).map(([k, v]) => [k, v]);
    for (const [key, label] of [["soundSession", "Ende einer Session"], ["soundBreak", "Ende einer Pause"], ["soundDone", "Ende des gesamten Fokuszeitraums"]]) {
      const row = el("div", "inline");
      row.append(select(`focus.${key}`, sounds), button("Anhören", () => playSound(D.focus[key], D.focus.volume)));
      b.append(field(label, row));
    }
    const vol = document.createElement("input");
    vol.type = "range"; vol.min = 0; vol.max = 100; vol.value = D.focus.volume;
    vol.addEventListener("input", () => { D.focus.volume = Number(vol.value); });
    b.append(field("Lautstärke", vol));
    b.append(section("Freedom"));
    b.append(field("Link zum Öffnen", text("focus.freedomUrl", { placeholder: "https://freedom.to" }), "Freedom hat keine Schnittstelle. Der Button öffnet nur diesen Link."));
  },

  music(b) {
    b.append(note("Für Spotify brauchst du Premium und eine eigene App im Spotify Developer Dashboard. Die Anleitung steht in der README."));
    b.append(field("Spotify Client-ID", text("music.clientId", { type: "password" })));
    const redirect = (() => { try { return chrome.identity.getRedirectURL(); } catch (e) { return ""; } })();
    const r = document.createElement("input"); r.type = "text"; r.readOnly = true; r.value = redirect;
    r.addEventListener("focus", () => r.select());
    b.append(field("Redirect-URI (bei Spotify eintragen)", r));
    b.append(field("Playlist (Link oder URI)", text("music.playlist", { placeholder: "https://open.spotify.com/playlist/…" })));
    b.append(check("music.playOnFocus", "Musik starten, wenn eine Fokus-Session beginnt"));
    b.append(check("music.pauseOnBreak", "Musik pausieren in Pausen und am Ende"));
    b.append(check("music.shuffle", "Zufällige Reihenfolge"));
    const msg = el("span", "status");
    const row = el("div", "inline");
    row.append(
      button("Verbinden", async () => { msg.textContent = ""; try { await updateSettings((s) => { s.music.clientId = D.music.clientId; }); await spLogin(); msg.textContent = "Verbunden."; renderAll(); } catch (e) { msg.textContent = e.message; } }),
      button("Trennen", async () => { await spLogout(); msg.textContent = "Getrennt."; renderAll(); }),
      msg);
    b.append(row);
  },

  notes(b) {
    b.append(note("Notizen entstehen im Notiz-Kasten auf der Startseite. Mit Joplin verbindest du sie so: Öffne Joplin am Computer, dann Extras, Optionen, Web Clipper, und schalte den Web-Clipper-Dienst ein. Unter Erweiterte Optionen findest du den Autorisierungs-Token. Joplin muss laufen, wenn du eine Notiz sendest. Joplin synchronisiert sie anschließend wie gewohnt mit deinen anderen Geräten. Der Kontakt bleibt auf deinem Computer (127.0.0.1)."));
    b.append(field("Joplin Autorisierungs-Token", text("joplin.token", { type: "password" })));
    b.append(field("Port", number("joplin.port", 1, 65535), "Standard ist 41184. Joplin sucht selbst nach einem freien Port, wenn dieser belegt ist."));
    const msg = el("span", "status");
    const sel = document.createElement("select");
    const fill = (list) => {
      sel.innerHTML = "";
      const o0 = document.createElement("option"); o0.value = ""; o0.textContent = "Standard-Notizbuch von Joplin"; sel.append(o0);
      for (const f of list) { const o = document.createElement("option"); o.value = f.id; o.textContent = f.title; sel.append(o); }
      sel.value = D.joplin.folderId;
      if (sel.value !== D.joplin.folderId && D.joplin.folderId) { const o = document.createElement("option"); o.value = D.joplin.folderId; o.textContent = D.joplin.folderName || D.joplin.folderId; sel.append(o); sel.value = D.joplin.folderId; }
    };
    fill([]);
    sel.addEventListener("change", () => { D.joplin.folderId = sel.value; D.joplin.folderName = sel.value ? sel.options[sel.selectedIndex].textContent : ""; });
    const row = el("div", "inline");
    row.append(button("Notizbücher laden", async () => {
      msg.textContent = "Lade …";
      try { fill(await jpFolders(D)); msg.textContent = ""; }
      catch (e) { msg.textContent = "Joplin nicht erreichbar oder Token falsch. Läuft Joplin mit eingeschaltetem Web Clipper?"; }
    }), msg);
    b.append(field("Notizbuch", sel), row);
  },

  countdown(b) {
    b.append(note("Bis zu drei Daten, auf die du hinarbeitest. Sie erscheinen unter der Uhr."));
    b.append(listEditor("countdown.items", 3, (it) => {
      const d = document.createElement("input"); d.type = "date"; d.value = it.date || "";
      d.addEventListener("input", () => { it.date = d.value; });
      return [rowInput(it, "label", "Name, z. B. Abgabe Masterarbeit", "wide"), d];
    }, () => ({ label: "", date: "" }), "+ Countdown hinzufügen"));
  },

  shortcuts(b) {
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
  },

  background(b) {
    b.append(section("Eigenes Bild"));
    b.append(note("Ein Bild von deinem Computer. Es wird verkleinert und nur in diesem Browser-Profil gespeichert. Export und Sync enthalten es nicht."));
    const prev = document.createElement("img"); prev.className = "bgprev"; prev.hidden = true;
    store.get("customBg").then(({ customBg }) => { if (customBg) { prev.src = customBg; prev.hidden = false; } });
    const file = document.createElement("input"); file.type = "file"; file.accept = "image/*";
    const msg = el("span", "status");
    file.addEventListener("change", async () => {
      if (!file.files[0]) return;
      try {
        const bmp = await createImageBitmap(file.files[0]);
        const k = Math.min(1, 2560 / Math.max(bmp.width, bmp.height));
        const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
        cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
        const url = cv.toDataURL("image/jpeg", 0.85);
        await store.set({ customBg: url });
        prev.src = url; prev.hidden = false; D.background.useCustom = true;
        msg.textContent = "Bild gespeichert. Mit Speichern wird es angezeigt.";
      } catch (e) { msg.textContent = "Das Bild konnte nicht gelesen werden."; }
    });
    const rm = button("Bild entfernen", async () => { await store.remove("customBg"); prev.hidden = true; D.background.useCustom = false; msg.textContent = "Entfernt."; });
    b.append(prev, file, check("background.useCustom", "Eigenes Bild statt Unsplash verwenden"), el("div", "inline"), rm, msg);
    b.append(section("Unsplash"));
    b.append(check("background.enabled", "Tagesbild von Unsplash anzeigen"));
    b.append(field("Unsplash Access Key", text("background.unsplashKey", { type: "password" })));
    b.append(field("Suchbegriff (Englisch klappt am besten)", text("background.query", { placeholder: "landscape nature" })));
  },

  data(b) {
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

    /* Sync */
    b.append(section("Sync zwischen Browser-Profilen"));
    const syncBox = el("div", "syncbox");
    b.append(syncBox);
    const drawSync = async () => {
      syncBox.innerHTML = "";
      const i = await syncInfo();
      if (!i.supported) {
        syncBox.append(note("Dein Browser blockiert den Dateizugriff, den die Sync-Datei braucht. Brave tut das standardmäßig. Du kannst Export und Import nutzen oder in brave://flags die Option File System Access API aktivieren."));
        return;
      }
      syncBox.append(note("Alle Profile zeigen auf dieselbe verschlüsselte Datei, zum Beispiel in einem Cloud-Ordner. Das jüngste Speichern gewinnt. Das Passwort ist Pflicht und wird nur bis zum Browserende gemerkt. Spotify-Login und Timer-Stand gehören zum jeweiligen Profil."));
      if (i.connected) {
        syncBox.append(el("div", "status", `Verbunden mit ${i.name}. ${i.status ? i.status.msg : ""}`));
        const row = el("div", "inline");
        row.append(
          button("Jetzt abgleichen", async () => { const r = await syncNow(true); await drawSync(); if (r === "pulled") { await renderAll(); D = await loadSettings(); D0 = structuredClone(D); } }),
          button("Trennen", async () => { await syncDisconnect(); drawSync(); renderSyncHint(); }));
        syncBox.append(row);
      } else {
        const sp = document.createElement("input"); sp.type = "password"; sp.placeholder = "Sync-Passwort"; sp.autocomplete = "new-password";
        syncBox.append(field("Sync-Passwort", sp));
        const row = el("div", "inline");
        const go = (mode) => async () => { try { msg.textContent = ""; await syncConnect(mode, sp.value); await renderAll(); D = await loadSettings(); D0 = structuredClone(D); await drawSync(); } catch (e) { if (e.name !== "AbortError") msg.textContent = e.message; } };
        row.append(button("Neue Sync-Datei anlegen", go("new")), button("Vorhandene Datei wählen", go("existing")));
        syncBox.append(row);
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
  },
};

/* ---------- Dialog ---------- */
function draw() {
  const nav = $("tabs"), body = $("tab-body");
  nav.innerHTML = "";
  for (const [k, t] of TABS) {
    const b = el("button", k === curTab ? "on" : "", t);
    b.type = "button";
    b.addEventListener("click", () => { curTab = k; draw(); });
    nav.append(b);
  }
  body.innerHTML = "";
  BUILD[curTab](body);
  body.scrollTop = 0;
}

async function openSettings() {
  D = await loadSettings();
  D0 = structuredClone(D);
  $("save-msg").textContent = "";
  draw();
  $("settings").showModal();
}
function closeSettings() { $("settings").close(); }

const originOf = (u) => { try { return new URL(u).origin + "/*"; } catch (e) { return null; } };

async function saveFromDialog() {
  const msg = $("save-msg");
  msg.textContent = "";
  /* 1. Zugriff für neue Kalender-Hosts anfragen. Das muss direkt nach dem Klick passieren. */
  const origins = [...new Set(D.calendar.sources.map((s) => normalizeIcalUrl(s.url)).filter(Boolean).map(originOf).filter(Boolean))];
  if (origins.length) {
    const missing = [];
    for (const o of origins) if (!(await chrome.permissions.contains({ origins: [o] }))) missing.push(o);
    if (missing.length) {
      let ok = false;
      try { ok = await chrome.permissions.request({ origins: missing }); } catch (e) { ok = false; }
      if (!ok) { msg.textContent = "Ohne Zugriff auf den Kalender-Server kann Tagwerk den Kalender nicht lesen. Bitte erlauben."; return false; }
    }
  }
  /* 2. Zeitzonen prüfen */
  if (D.clock.tz && !validTz(D.clock.tz)) { msg.textContent = `Unbekannte Zeitzone: ${D.clock.tz}`; curTab = "clock"; draw(); return false; }
  D.clock.world = D.clock.world.filter((w) => w.tz.trim());
  for (const w of D.clock.world) if (!validTz(w.tz.trim())) { msg.textContent = `Unbekannte Zeitzone: ${w.tz}`; curTab = "clock"; draw(); return false; }
  D.clock.world.forEach((w) => { w.tz = w.tz.trim(); w.label = (w.label || "").trim() || tzCity(w.tz); });
  /* 3. Orte suchen */
  const oldByQuery = new Map(D0.weather.places.map((p) => [p.query, p]));
  const places = [];
  for (const p of D.weather.places) {
    const q = (p.query || "").trim();
    if (!q) continue;
    const old = oldByQuery.get(q);
    if (old && old.lat) { places.push(old); continue; }
    try {
      const g = await geocode(q);
      if (!g) { msg.textContent = `Ort nicht gefunden: ${q}`; curTab = "weather"; draw(); return false; }
      places.push(g);
    } catch (e) { msg.textContent = "Ortssuche nicht erreichbar."; return false; }
  }
  D.weather.places = places;
  D.calendar.sources = D.calendar.sources.filter((s) => (s.url || "").trim()).map((s) => ({ name: (s.name || "").trim() || "Kalender", url: s.url.trim() }));
  /* 4. Speichern */
  const saved = await saveSettings(D);
  if (typeof syncPushSoon === "function") syncPushSoon();
  S = saved;
  await renderAll();
  return true;
}

$("settings").addEventListener("close", () => { if (S) applyTheme(S.appearance); });
$("open-settings").addEventListener("click", openSettings);
$("settings-close").addEventListener("click", closeSettings);
$("settings-cancel").addEventListener("click", closeSettings);
$("settings-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (await saveFromDialog()) closeSettings();
});
