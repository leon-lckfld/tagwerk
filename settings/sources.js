/* Einstellungen, Reiter für Datenquellen: Aufgaben (Todoist), Kalender, Wetter, Musik (Spotify), Notizen (Joplin, Obsidian) */

BUILD.tasks = function (b) {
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
};


BUILD.calendar = function (b) {
  b.append(note("Eingetragen wird die geheime iCal-Adresse deines Kalenders (Endung .ics oder webcal://). Das funktioniert mit Google, Proton, Outlook, Nextcloud und jedem anderen Dienst mit iCal-Link. Tagwerk liest nur und schreibt nie etwas zurück. Beim Speichern fragt der Browser einmal nach dem Zugriff auf den Server des Links."));
  b.append(listEditor("calendar.sources", 5, (it) => [rowInput(it, "name", "Name"), rowInput(it, "url", "https://… oder webcal://…", "wide")], () => ({ name: "", url: "" }), "+ Kalender hinzufügen"));
  b.append(section("Darstellung"));
  b.append(check("calendar.hideAllDay", "Ganztägige Termine ausblenden"));
  b.append(field("Detailgrad", select("calendar.view", [["full", "Vollständig (alle Details)"], ["normal", "Normal (wichtigste Details)"], ["compact", "Kompakt (nur Titel und Zeit)"]])));
};


BUILD.weather = function (b) {
  b.append(note("Bis zu drei Orte. Beim Speichern wird der Ort bei Open-Meteo gesucht. Ein Ortsname genügt, z. B. Kopenhagen."));
  b.append(check("weather.sun", "Sonnenaufgang und Sonnenuntergang anzeigen"));
  b.append(listEditor("weather.places", 3, (it) => [rowInput(it, "query", "Ort", "wide")], () => ({ query: "", name: "", lat: 0, lon: 0 }), "+ Ort hinzufügen"));
};


BUILD.music = function (b) {
  b.append(note("Für Spotify brauchst du Premium und eine eigene App im Spotify Developer Dashboard. Die Anleitung steht in der README."));
  b.append(field("Spotify Client-ID", text("music.clientId", { type: "password" })));
  const redirect = (() => { try { return chrome.identity.getRedirectURL(); } catch (e) { return ""; } })();
  const r = document.createElement("input"); r.type = "text"; r.readOnly = true; r.value = redirect;
  r.addEventListener("focus", () => r.select());
  b.append(field("Redirect-URI (bei Spotify eintragen)", r, "Bleibt seit Tagwerk 0.9 bei jedem Update gleich. Du trägst sie nur einmal bei Spotify ein."));
  /* Fokus-Playlist: aus deinen Playlists wählen oder einen Link einfügen */
  const pl = text("music.playlist", { placeholder: "https://open.spotify.com/playlist/…" });
  pl.addEventListener("input", () => { D.music.playlistName = ""; });
  const pick = document.createElement("select");
  pick.hidden = true;
  store.get("spPlaylists").then(({ spPlaylists }) => {
    const items = (spPlaylists && spPlaylists.items) || [];
    if (!items.length) return;
    const o0 = document.createElement("option"); o0.value = ""; o0.textContent = "Aus deinen Playlists wählen …"; pick.append(o0);
    for (const p of items) { const o = document.createElement("option"); o.value = p.uri; o.textContent = p.name; pick.append(o); }
    pick.value = items.some((p) => p.uri === spParseUri(D.music.playlist)) ? spParseUri(D.music.playlist) : "";
    pick.hidden = false;
  });
  pick.addEventListener("change", () => {
    if (!pick.value) return;
    D.music.playlist = pick.value; D.music.playlistName = pick.options[pick.selectedIndex].textContent; pl.value = pick.value;
  });
  b.append(field("Fokus-Playlist", el("div", "list"), "Startet mit jeder Fokus-Session. Du kannst sie auch direkt in der Spotify-Karte mit dem Zielscheiben-Symbol festlegen."));
  b.lastChild.querySelector(".list").append(pick, pl);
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
};


BUILD.notes = function (b) {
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

  b.append(section("Obsidian"));
  b.append(note("Zwei Wege. Ordner: Tagwerk schreibt die Notiz als Markdown-Datei direkt in einen Ordner deiner Wahl, zum Beispiel in deinen Vault. Dafür muss dein Browser den Ordnerzugriff erlauben (in Brave: brave://flags, File System Access API). Obsidian-Link: Tagwerk öffnet Obsidian, und Obsidian legt die Notiz selbst an. Das klappt ohne Sonderrechte, ist aber für lange Notizen ungeeignet."));
  b.append(field("Speichern in Obsidian", select("notes.obsidian", [["off", "Aus"], ["folder", "In einen Ordner schreiben"], ["uri", "Über Obsidian-Link öffnen"]], () => draw())));
  if (D.notes.obsidian === "folder") {
    const nm = el("span", "status");
    const refresh = async () => { const h = await ddGet("obsidian").catch(() => null); nm.textContent = h ? `Gewählt: ${h.name}` : "Noch kein Ordner gewählt."; };
    refresh();
    const row2 = el("div", "inline");
    row2.append(button("Ordner wählen", async () => {
      try { const h = await showDirectoryPicker({ id: "obsidian", mode: "readwrite", startIn: "documents" }); await ddSet("obsidian", h); refresh(); }
      catch (e) { if (e.name !== "AbortError") nm.textContent = "Ordnerzugriff nicht möglich: " + e.message; }
    }), nm);
    b.append(field("Zielordner", row2, "Wähle am besten deinen Vault oder direkt einen Ordner darin."));
    b.append(field("Unterordner (optional)", text("notes.folder", { placeholder: "z. B. Inbox/Tagwerk" }), "Wird im gewählten Ordner angelegt, falls er fehlt."));
  }
  if (D.notes.obsidian === "uri") {
    b.append(field("Name des Vaults", text("notes.vault", { placeholder: "z. B. Claude" }), "Genau so, wie der Vault in Obsidian heißt."));
    b.append(field("Ordner im Vault (optional)", text("notes.folder", { placeholder: "z. B. Inbox" })));
  }
  if (D.notes.obsidian !== "off") b.append(check("notes.frontmatter", "Kopfzeile mit Datum und Quelle (YAML) einfügen"));
};


