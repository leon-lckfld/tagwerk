/* Einstellungen, Bereich Dienste: Todoist, Kalender, Wetter, Unsplash, Freedom */
const originOf = (u) => { const x = normalizeIcalUrl(u); return x ? originPattern(x) : ""; };

/* Unter einem Kalender: Knopf für den Zugriff, falls der Browser ihn noch nicht erlaubt.
   Die Frage des Browsers darf nur direkt nach einem Klick kommen. */
async function calendarAccess(it, box) {
  box.textContent = "";
  const origin = originOf(it.url);
  if (!origin || await chrome.permissions.contains({ origins: [origin] })) return;
  box.replaceChildren(btns(button("Zugriff auf den Kalender erlauben", async () => {
    let ok = false;
    try { ok = await chrome.permissions.request({ origins: [origin] }); } catch (e) { /* abgelehnt */ }
    say(ok ? "" : "Ohne diesen Zugriff kann Tagwerk den Kalender nicht lesen.");
    if (ok) { box.textContent = ""; loadEvents(S); }
  }, "btn primary")));
}

function projectPicker() {
  const box = el("div");
  const load = async () => {
    if (!S.tasks.token) { box.textContent = ""; return; }
    try {
      const list = await tdProjects(S.tasks.token);
      box.replaceChildren(chips("tasks.projects", "Projekte (ohne Auswahl: alle)", list.map((p) => [p.id, p.name])));
    } catch (e) { box.replaceChildren(note("Die Projekte konnten nicht geladen werden.")); }
  };
  return { box, load };
}

/* Orte werden beim Hinzufügen gesucht, gespeichert wird nur ein gefundener Ort */
function placeEditor() {
  const wrap = el("div");
  const draw = () => {
    wrap.textContent = "";
    S.weather.places.forEach((p, idx) => {
      const r = el("div", "lrow"), x = el("button", "ibtn"); x.type = "button"; setIcon(x, "close", `${p.name} entfernen`);
      x.addEventListener("click", async () => { await commit("weather.places", (list) => list.filter((_, i) => i !== idx)); draw(); });
      r.append(el("span", "", p.name), x); wrap.append(r);
    });
    if (S.weather.places.length >= 3) return;
    const f = el("form", "lrow"), i = input("text", "", "Ort, z. B. Hamburg"), b = el("button", "btn", "Hinzufügen");
    f.append(i, b);
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const q = i.value.trim();
      if (!q || b.disabled) return;
      b.disabled = true; say("");
      try {
        const g = await geocode(q);
        if (!g) say(`Ort nicht gefunden: ${q}`);
        else { await commit("weather.places", (list) => [...list, g]); draw(); }
      } catch (err) { say("Die Ortssuche ist gerade nicht erreichbar."); }
      b.disabled = false;
    });
    wrap.append(f);
  };
  draw();
  return wrap;
}

BUILD.services = function () {
  const projects = projectPicker();
  const token = text("tasks.token", "API-Token", { type: "password", width: 170 });
  token.addEventListener("change", () => setTimeout(projects.load, 300));
  const todoist = service("Todoist", () => (S.tasks.token ? ["Verbunden", true] : ["Nicht eingerichtet", false]),
    token, ...(S.tasks.token ? [] : [note("In Todoist unter Einstellungen, Integrationen, Entwickler.")]),
    chips("tasks.scopes", "Fälligkeit", [["overdue", "Überfällig"], ["today", "Heute"], ["tomorrow", "Morgen"], ["week", "7 Tage"], ["nodate", "Ohne Datum"]]),
    chips("tasks.priorities", "Priorität", [[4, "P1"], [3, "P2"], [2, "P3"], [1, "P4"]]),
    projects.box, select("tasks.sort", "Sortierung", [["priority", "Priorität"], ["date", "Datum"]]));
  todoist.addEventListener("toggle", () => { if (todoist.open) projects.load(); });

  const cals = listEditor("calendar.sources", 5, (it, save, more) => {
    const url = rowInput(it, "url", "iCal-Link", save, { wide: true, check: (v) => (!v || normalizeIcalUrl(v) ? "" : "Die Adresse muss mit https:// oder webcal:// beginnen.") });
    url.addEventListener("change", () => calendarAccess(it, more));
    calendarAccess(it, more);
    return [rowInput(it, "name", "Name", save), url];
  }, () => ({ name: "", url: "" }), "Kalender hinzufügen");

  const box = el("div"); box.style.marginTop = "12px";
  box.append(todoist,
    service("Kalender", () => { const n = S.calendar.sources.length; return n ? [n === 1 ? "1 Kalender" : `${n} Kalender`, true] : ["Nicht eingerichtet", false]; },
      cals, note("Die geheime iCal-Adresse deines Kalenders, sie endet meist auf .ics. Tagwerk liest nur.")),
    service("Wetter", () => (S.weather.places.length ? [S.weather.places.map((p) => p.name).join(", "), true] : ["Kein Ort", false]),
      placeEditor(), toggle("weather.sun", "Sonnenauf- und -untergang")),
    service("Unsplash", () => (S.background.unsplashKey ? ["Jeden Tag ein neues Bild", true] : ["Nicht eingerichtet", false]),
      text("background.unsplashKey", "Access Key", { type: "password", width: 170 }), note("Kostenlos unter unsplash.com/developers.")),
    service("Freedom", () => (safeHttpUrl(S.focus.freedomUrl) ? ["Knopf im Fokus-Timer", true] : ["Ausgeblendet", false]),
      text("focus.freedomUrl", "Link", { placeholder: "https://freedom.to", width: 200 }), note("Der Knopf öffnet nur diese Seite. Ohne Link verschwindet er.")));
  return [box];
};
