/* Automatische Tests für die Logik von Tagwerk. Laufen im Browser (tests/index.html), ohne Netz und ohne Installation.
   Neue Tests: test("Name", () => { … }) in der passenden Gruppe ergänzen. */
const TESTS = [];
let GROUP = "";
const group = (name) => { GROUP = name; };
const test = (name, fn) => TESTS.push({ group: GROUP, name, fn });

function eq(actual, expected, msg) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${msg ? msg + ": " : ""}erwartet ${e}, bekommen ${a}`);
}
function ok(cond, msg) { if (!cond) throw new Error(msg || "Bedingung nicht erfüllt"); }
async function throwsMsg(fn, expected) {
  try { await fn(); } catch (e) { eq(e.message, expected, "Fehlermeldung"); return; }
  throw new Error(`erwartet Fehler "${expected}", es kam keiner`);
}
const clone = (o) => JSON.parse(JSON.stringify(o));

/* ---------- Einstellungen: Prüfen, Standardwerte, Migration ---------- */
group("Einstellungen");
test("leere Eingabe ergibt vollständige Standardwerte", () => {
  const s = sanitizeSettings({});
  eq(s.v, SETTINGS_VERSION); eq(s.appearance.theme, "dark"); eq(s.focus.focusMin, 25); eq(s.background.mode, "unsplash");
  eq(Object.keys(s.modules).sort(), Object.keys(DEFAULT_SETTINGS.modules).sort());
});
test("Symbolleiste: Standard versteckt, nur shown/hidden erlaubt", () => {
  const s = sanitizeSettings({ dock: { tasks: "shown", notes: "quatsch", clock: "hidden" } });
  eq(Object.keys(s.dock).sort(), Object.keys(DEFAULT_SETTINGS.modules).sort());
  eq(s.dock.tasks, "shown"); eq(s.dock.notes, "hidden"); eq(s.dock.clock, "hidden"); eq(s.dock.main, "shown");
});
test("unsinnige Werte werden begrenzt oder ersetzt", () => {
  const s = sanitizeSettings({ focus: { focusMin: 9999, breakMin: -3, sessions: "abc" }, appearance: { theme: "gibtsnicht", font: 7 }, tasks: { max: "x", priorities: [9, 4, 4, "2"] } });
  eq(s.focus.focusMin, 180); eq(s.focus.breakMin, 1); eq(s.focus.sessions, DEFAULT_SETTINGS.focus.sessions);
  eq(s.appearance.theme, "dark"); eq(s.appearance.font, "theme"); eq(s.tasks.max, DEFAULT_SETTINGS.tasks.max); eq(s.tasks.priorities, [4, 2]);
});
test("unbekannte Felder werden verworfen", () => {
  const s = sanitizeSettings({ hacker: 1, general: { name: "Leon", extra: true } });
  ok(!("hacker" in s)); ok(!("extra" in s.general)); eq(s.general.name, "Leon");
});
test("Prüfen ist idempotent", () => {
  const once = sanitizeSettings({ general: { name: " Test " }, weather: { places: [{ query: "Prag", name: "Prag", lat: 50, lon: 14 }] } });
  eq(sanitizeSettings(clone(once)), once);
});
test("ungültige Orte und Farben fallen weg", () => {
  const s = sanitizeSettings({ weather: { places: [{ name: "X", lat: 999, lon: 0 }, { name: "Prag", lat: 50, lon: 14 }] }, background: { color: "rot" } });
  eq(s.weather.places.length, 1); eq(s.background.color, "#ffffff");
});
test("Hintergrund aus Version 0.7 wird übernommen", () => {
  eq(sanitizeSettings({ background: { enabled: false } }).background.mode, "theme");
  eq(sanitizeSettings({ background: { useCustom: true, enabled: true } }).background.mode, "image");
  eq(sanitizeSettings({ background: { enabled: true } }).background.mode, "unsplash");
  eq(sanitizeSettings({ background: { mode: "color", enabled: false } }).background.mode, "color");
});
test("ältere Versionen lesen weiter enabled/useCustom", () => {
  const b = sanitizeSettings({ background: { mode: "image" } }).background;
  eq([b.enabled, b.useCustom], [false, true]);
});
test("Migration aus den losen Werten von 0.1 bis 0.4", () => {
  const m = migrateSettings({ v: 0, name: "Leon", todoistToken: "abc", pomoCfg: { focusMin: 50, rounds: 3 }, spPlay: false });
  const s = sanitizeSettings(m.obj);
  eq(s.general.name, "Leon"); eq(s.tasks.token, "abc"); eq(s.focus.focusMin, 50); eq(s.focus.sessions, 3); eq(s.music.playOnFocus, false);
});
test("Dateien neuerer Versionen werden erkannt", () => {
  eq(migrateSettings({ v: SETTINGS_VERSION + 1 }).newer, true);
  eq(migrateSettings({ v: SETTINGS_VERSION }).newer, false);
});

/* ---------- Verschlüsselung ---------- */
group("Verschlüsselung");
const PW = "testpasswort";
let packed = null;
test("Einstellungen verschlüsseln und wieder öffnen", async () => {
  const s = sanitizeSettings({ general: { name: "Geheim" }, tasks: { token: "tok" } });
  packed = await vaultPack(s, PW);
  eq(packed.encrypted, true); ok(!JSON.stringify(packed).includes("Geheim"), "Klartext steht in der Datei");
  const r = await vaultUnpack(packed, PW);
  eq(r.settings.general.name, "Geheim"); eq(r.settings.tasks.token, "tok");
});
test("falsches Passwort wird abgelehnt", async () => { await throwsMsg(() => vaultUnpack(packed, "falsch"), "WRONG_PASSWORD"); });
test("fehlendes Passwort wird gemeldet", async () => { await throwsMsg(() => vaultUnpack(packed, ""), "PASSWORD_REQUIRED"); });
test("veränderte Daten werden erkannt", async () => {
  const f = clone(packed); f.data = f.data.slice(0, -6) + (f.data.slice(-6, -5) === "A" ? "B" : "A") + f.data.slice(-5);
  await throwsMsg(() => vaultUnpack(f, PW), "WRONG_PASSWORD");
});
test("unsinnige Rundenzahl wird abgelehnt", async () => {
  const f = clone(packed); f.kdf.iterations = 10;
  await throwsMsg(() => vaultUnpack(f, PW), "WRONG_PASSWORD");
});
test("unverschlüsselte Datei geht hin und zurück", async () => {
  const f = await vaultPack(sanitizeSettings({ general: { name: "Offen" } }), "");
  eq(f.encrypted, false); eq((await vaultUnpack(f, "")).settings.general.name, "Offen");
});
test("Salt wird weiterverwendet, der IV ist jedes Mal neu", async () => {
  const f = await vaultPack(sanitizeSettings({}), PW, vaultSaltOf(packed));
  eq(f.kdf.salt, packed.kdf.salt); ok(f.cipher.iv !== packed.cipher.iv, "IV wurde wiederverwendet");
  await vaultUnpack(f, PW);
});
test("Datei einer neueren Version wird abgelehnt", async () => {
  const f = clone(packed); f.fileVersion = 99;
  await throwsMsg(() => vaultUnpack(f, PW), "Die Datei stammt von einer neueren Tagwerk-Version. Bitte Tagwerk zuerst aktualisieren.");
});
test("fremde Datei wird abgelehnt", async () => { await throwsMsg(() => vaultUnpack({ format: "anders" }, PW), "Das ist keine Tagwerk-Einstellungsdatei."); });
test("Statistik-Datei versiegeln und öffnen", async () => {
  const f = await vaultSeal({ profiles: { a: { log: { "2026-11-25": { s: 2, m: 50 } } } } }, PW, "stats", 1, vaultSaltOf(packed));
  eq((await vaultOpen(f, PW, "stats")).profiles.a.log["2026-11-25"].m, 50);
  await throwsMsg(() => vaultOpen(f, PW, "anderes"), "Unbekanntes Dateiformat.");
});

/* ---------- Markdown ---------- */
group("Markdown");
const md = (src) => { const root = document.createElement("div"); renderMarkdown(src, root); return root; };
test("Überschrift, fett, Liste, Aufgabe, Code", () => {
  const r = md("# Titel\n**fett** und *kursiv*\n- eins\n- [x] erledigt\n```\ncode\n```");
  eq(r.querySelector("h2").textContent, "Titel"); eq(r.querySelector("strong").textContent, "fett"); eq(r.querySelector("em").textContent, "kursiv");
  eq(r.querySelectorAll("li").length, 2); eq(r.querySelector("li.md-task input").checked, true); eq(r.querySelector("pre code").textContent, "code");
});
test("HTML wird nie ausgeführt, nur als Text gezeigt", () => {
  const r = md('<img src=x onerror="alert(1)"> <script>alert(2)</script>');
  eq(r.querySelectorAll("img, script").length, 0); ok(r.textContent.includes("<img"), "Text fehlt");
});
test("nur http(s)-Links werden zu Links", () => {
  const r = md("[gut](https://example.org) [böse](javascript:alert(1))");
  const links = r.querySelectorAll("a");
  eq(links.length, 1); eq(links[0].href, "https://example.org/"); eq(links[0].rel, "noopener");
});

/* ---------- Fokus-Plan ---------- */
group("Fokus-Plan");
test("4 Sessions mit 3 Pausen", () => {
  const p = buildPlan({ mode: "sessions", sessions: 4, focusMin: 25, breakMin: 5, longBreakMin: 15, longEvery: 0 });
  eq([p.sessions, p.breaks, p.totalMin], [4, 3, 115]); eq(p.steps[p.steps.length - 1].type, "focus");
  eq(describePlan(p), "4 Sessions à 25 min, 3 Pausen, gesamt 1 h 55 min");
});
test("Gesamtzeit wird genau eingehalten", () => {
  for (const total of [30, 90, 120, 200]) eq(buildPlan({ mode: "total", totalMin: total, focusMin: 25, breakMin: 5, longBreakMin: 15, longEvery: 0 }).totalMin, total, `${total} min`);
});
test("lange Pause nach jeder zweiten Session", () => {
  const p = buildPlan({ mode: "sessions", sessions: 5, focusMin: 25, breakMin: 5, longBreakMin: 15, longEvery: 2 });
  eq(p.longBreaks, 2); eq(p.steps.filter((s) => s.type === "long").map((s) => s.min), [15, 15]);
});
test("Minuten lesbar", () => { eq([fmtMinutes(59), fmtMinutes(60), fmtMinutes(125)], ["59 min", "1 h", "2 h 5 min"]); });

/* ---------- Kalender (iCal) ---------- */
group("Kalender");
const REF = new Date(2026, 10, 25, 9, 0); // Mittwoch, 25.11.2026
const ics = (...events) => ["BEGIN:VCALENDAR", ...events.flatMap((e) => ["BEGIN:VEVENT", ...e, "END:VEVENT"]), "END:VCALENDAR"].join("\r\n");
test("einfacher Termin heute, Text mit Escapes und Zeilenumbruch", () => {
  const out = eventsForDay(ics(["UID:1", "SUMMARY:Treffen\\, wichtig", "LOCATION:Raum", "  1", "DTSTART:20261125T100000", "DTEND:20261125T110000"]), REF);
  eq(out.length, 1); eq(out[0].title, "Treffen, wichtig"); eq(out[0].location, "Raum 1");
  eq(new Date(out[0].start).getHours(), 10);
});
test("ganztägig, abgesagt und andere Tage", () => {
  const out = eventsForDay(ics(
    ["UID:a", "SUMMARY:Ganztag", "DTSTART;VALUE=DATE:20261125", "DTEND;VALUE=DATE:20261126"],
    ["UID:b", "SUMMARY:Abgesagt", "STATUS:CANCELLED", "DTSTART:20261125T120000", "DTEND:20261125T130000"],
    ["UID:c", "SUMMARY:Morgen", "DTSTART:20261126T120000", "DTEND:20261126T130000"]), REF);
  eq(out.map((e) => [e.title, e.allDay]), [["Ganztag", true]]);
});
test("wöchentliche Serie mit Ausnahme", () => {
  const ev = ["UID:w", "SUMMARY:Jour fixe", "DTSTART:20261104T090000", "DTEND:20261104T093000", "RRULE:FREQ=WEEKLY;BYDAY=WE"];
  eq(eventsForDay(ics(ev), REF).length, 1);
  eq(eventsForDay(ics([...ev, "EXDATE:20261125T090000"]), REF).length, 0);
});
test("Links nur mit http(s)", () => {
  const out = eventsForDay(ics(["UID:l", "SUMMARY:L", "URL:javascript:alert(1)", "DTSTART:20261125T100000", "DTEND:20261125T110000"]), REF);
  eq(out[0].url, "");
});

/* ---------- Aufgaben (Todoist) ---------- */
group("Aufgaben");
const TODAY = "2026-11-25";
const task = (id, date, priority = 1, project = "p1") => ({ id, content: id, priority, project_id: project, due: date ? { date } : null });
test("Einordnung nach Fälligkeit", () => {
  eq(["2026-11-20", "2026-11-25T10:00:00", "2026-11-26", "2026-11-30", "2026-12-20", null].map((d) => taskBucket(task("x", d), TODAY)),
    ["overdue", "today", "tomorrow", "week", "later", "nodate"]);
});
test("Filter nach Zeitraum, Priorität und Projekt", () => {
  const list = [task("a", "2026-11-20", 4), task("b", TODAY, 1), task("c", TODAY, 4, "p2"), task("d", "2026-11-27", 4)];
  const cfg = { scopes: ["overdue", "today"], allOpen: false, priorities: [4], projects: [] };
  eq(filterTasks(list, cfg, TODAY).map((t) => t.id), ["a", "c"]);
  eq(filterTasks(list, { ...cfg, projects: ["p1"] }, TODAY).map((t) => t.id), ["a"]);
  eq(filterTasks(list, { ...cfg, allOpen: true, priorities: [1, 4] }, TODAY).length, 4);
});
test("Sortierung nach Priorität und nach Datum", () => {
  const list = [task("spät-wichtig", "2026-11-28", 4), task("früh-unwichtig", "2026-11-21", 1), task("ohne", null, 3)];
  eq(sortTasks(list, "priority").map((t) => t.id), ["spät-wichtig", "ohne", "früh-unwichtig"]);
  eq(sortTasks(list, "date").map((t) => t.id), ["früh-unwichtig", "spät-wichtig", "ohne"]);
});
test("Todoist-Abfrage", () => { eq(tdQuery(["overdue", "week", "quatsch"]), "overdue | 7 days"); });

/* ---------- Farben ---------- */
group("Farben");
test("Farbeingaben in allen Schreibweisen", () => {
  eq([parseColor("navy"), parseColor("#ABC"), parseColor("fff"), parseColor("255, 200, 0"), parseColor("rgb(20 30 40)"), parseColor("200, 50, 40", "hsl"), parseColor("quatsch")],
    ["#000080", "#aabbcc", "#ffffff", "#ffc800", "#141e28", "#337799", ""]);
});
test("Umrechnung nach HSL", () => { eq([hexToHsl("#ffffff"), hexToHsl("#ff0000"), hexToHsl("#337799")], [[0, 0, 100], [0, 100, 50], [200, 50, 40]]); });
test("helle Hintergrundfarbe stellt die Schrift auf dunkel", () => {
  applyTheme({ theme: "dark", font: "theme", custom: DEFAULT_SETTINGS.appearance.custom }, { mode: "color", color: "#fde68a" });
  eq(document.documentElement.dataset.tone, "light");
  applyTheme({ theme: "minimal", font: "theme", custom: DEFAULT_SETTINGS.appearance.custom }, { mode: "color", color: "#111827" });
  eq(document.documentElement.dataset.tone, "dark");
  eq(getComputedStyle(document.documentElement).getPropertyValue("--accent").trim(), "#ffffff", "Akzent muss auf dunklem Grund hell werden");
});

/* ---------- Updates ---------- */
group("Update-Hinweis");
test("Versionen vergleichen", () => {
  eq(verParts("v0.8.1"), [0, 8, 1]); eq(verParts("1.2"), [1, 2, 0]); eq(verParts("abc"), null);
  ok(verNewer([0, 9, 0], [0, 8, 9])); ok(!verNewer([0, 8, 0], [0, 8, 0])); ok(!verNewer([0, 7, 9], [0, 8, 0]));
});

/* ---------- Ablauf ---------- */
(async function run() {
  const out = document.getElementById("out");
  let last = "", failed = 0;
  const results = [];
  for (const t of TESTS) {
    if (t.group !== last) { out.append(Object.assign(document.createElement("div"), { className: "grp", textContent: t.group })); last = t.group; }
    const row = document.createElement("div");
    try { await t.fn(); row.className = "t ok"; row.textContent = t.name; results.push({ ...t, ok: true }); }
    catch (e) {
      failed++; row.className = "t bad"; row.textContent = t.name;
      row.append(Object.assign(document.createElement("pre"), { textContent: e.message }));
      results.push({ ...t, ok: false, error: e.message });
    }
    out.append(row);
  }
  const sum = document.getElementById("sum");
  sum.textContent = failed ? `${failed} von ${TESTS.length} Tests fehlgeschlagen` : `Alle ${TESTS.length} Tests bestanden`;
  sum.className = failed ? "bad" : "ok";
  window.__results = results.map(({ group: g, name, ok: o, error }) => ({ group: g, name, ok: o, error }));
})();
