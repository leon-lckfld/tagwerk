/* Einstellungen, Reiter für Datenquellen: Aufgaben (Todoist), Kalender, Wetter */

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
