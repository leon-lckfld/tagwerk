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
  eq(s.v, SETTINGS_VERSION); eq(s.appearance, { accent: "orange", font: "brand" }); eq(s.focus.focusMin, 25); eq(s.background.mode, "unsplash");
  eq(Object.keys(s.modules).sort(), Object.keys(DEFAULT_SETTINGS.modules).sort());
});
test("0.9: versteckte Elemente werden ausgeschaltet, Symbolleiste, Spotify und Notizen entfallen", () => {
  const m = migrateSettings({
    v: 1, modules: { clock: true, main: true, tasks: true, events: true, weather: false, focus: true },
    dock: { clock: "shown", main: "shown", tasks: "hidden", events: "shown", weather: "shown", focus: "hidden" },
    music: { clientId: "x" }, notes: { obsidian: "uri" }, joplin: { token: "t" },
  });
  eq(m.obj.v, SETTINGS_VERSION);
  const s = sanitizeSettings(m.obj);
  eq(s.modules, { events: true, tasks: false, focus: false });
  ok(!("dock" in s) && !("music" in s) && !("notes" in s) && !("joplin" in s));
  ok(!("player" in s.modules) && !("notes" in s.modules));
});
test("0.8 ohne Symbolleiste: Auswahl bleibt wie sie war", () => {
  const s = sanitizeSettings(migrateSettings({ v: 1, modules: { tasks: true, events: false } }).obj);
  eq([s.modules.tasks, s.modules.events, s.modules.focus], [true, false, true]);
});
test("Update auf das neue Design: Zugänge und Angaben bleiben, Farbthemen und kleinere Optionen entfallen", () => {
  const old = {
    v: 1, meta: { updatedAt: 123 }, general: { name: "Test" },
    modules: { clock: true, main: true, tasks: true, events: true, weather: true, focus: true, countdown: false },
    clock: { tz: "Europe/Lisbon", hour24: false, seconds: true, date: false, world: [{ tz: "Asia/Tokyo", label: "Tokio" }] },
    background: { mode: "color", color: "#010203", unsplashKey: "u", query: "berge" },
    tasks: { token: "tok", scopes: ["today", "week"], allOpen: true, priorities: [4, 2], projects: ["11"], showProject: false, max: 9, sort: "date", quickAdd: false },
    calendar: { sources: [{ name: "K", url: "https://a.test/x.ics" }], hideAllDay: true, view: "full" },
    weather: { places: [{ query: "Prag", name: "Prag", lat: 50.1, lon: 14.4 }], sun: false },
    countdown: { items: [{ label: "Ziel", date: "2027-05-01" }] },
    shortcuts: { focusToggle: "G", settings: ",", quickAdd: "T", mainTask: "H", stats: "" },
    focus: { mode: "total", sessions: 7, totalMin: 200, focusMin: 42, breakMin: 8, longBreakMin: 21, longEvery: 3, autoNext: false, notify: false, volume: 33,
      soundSession: "ping", soundBreak: "none", soundDone: "soft", freedomUrl: "https://example.test/", focusMode: false, breathing: "suggest", lockTask: false },
    appearance: { theme: "ocean", font: "serif", custom: { bg1: "#010203", bg2: "#040506", fg: "#070809", accent: "#0a0b0c", tone: "light" } },
  };
  const s = sanitizeSettings(migrateSettings(clone(old)).obj);
  for (const k of ["meta", "general", "weather", "countdown", "shortcuts", "focus"]) eq(s[k], old[k], k);
  eq(s.modules, { events: true, tasks: true, focus: true });
  eq(s.clock, { tz: "Europe/Lisbon", hour24: false, seconds: true, world: [{ tz: "Asia/Tokyo", label: "Tokio" }] });
  eq(s.tasks, { token: "tok", scopes: ["overdue", "today", "tomorrow", "week", "nodate"], priorities: [4, 2], projects: ["11"], sort: "date" }, "alle offenen Aufgaben werden zu allen Zeiträumen");
  eq(s.calendar, { sources: old.calendar.sources, hideAllDay: true, from: 8, to: 22 });
  eq([s.background.mode, s.background.unsplashKey, s.background.query, s.background.dim], ["unsplash", "u", "berge", 35]);
  eq(s.appearance, { accent: "orange", font: "serif" });
});
test("Zeiträume der Aufgaben bleiben ohne „alle offenen“ unverändert", () => {
  eq(sanitizeSettings(migrateSettings({ v: 2, tasks: { scopes: ["today"], allOpen: false } }).obj).tasks.scopes, ["today"]);
});
test("Tageslinie: Das Ende liegt nach dem Beginn", () => {
  eq([sanitizeSettings({ calendar: { from: 20, to: 6 } }).calendar.to, sanitizeSettings({ calendar: { from: 99, to: 99 } }).calendar.from], [21, 22]);
});
test("Freedom lässt sich ausblenden", () => { eq(sanitizeSettings({ focus: { freedomUrl: "" } }).focus.freedomUrl, ""); });
test("unsinnige Werte werden begrenzt oder ersetzt", () => {
  const s = sanitizeSettings({ focus: { focusMin: 9999, breakMin: -3, sessions: "abc" }, appearance: { accent: "gibtsnicht", font: 7 }, background: { mode: "color", dim: 400 }, tasks: { priorities: [9, 4, 4, "2"] } });
  eq(s.focus.focusMin, 180); eq(s.focus.breakMin, 1); eq(s.focus.sessions, DEFAULT_SETTINGS.focus.sessions);
  eq(s.appearance, DEFAULT_SETTINGS.appearance); eq([s.background.mode, s.background.dim], ["unsplash", 100]); eq(s.tasks.priorities, [4, 2]);
});
test("unbekannte Felder werden verworfen", () => {
  const s = sanitizeSettings({ hacker: 1, general: { name: "Leon", extra: true } });
  ok(!("hacker" in s)); ok(!("extra" in s.general)); eq(s.general.name, "Leon");
});
test("Prüfen ist idempotent", () => {
  const once = sanitizeSettings({ general: { name: " Test " }, weather: { places: [{ query: "Prag", name: "Prag", lat: 50, lon: 14 }] } });
  eq(sanitizeSettings(clone(once)), once);
});
test("ungültige Orte fallen weg", () => {
  const s = sanitizeSettings({ weather: { places: [{ name: "X", lat: 999, lon: 0 }, { name: "Prag", lat: 50, lon: 14 }] }});
  eq(s.weather.places.length, 1);
});
test("Hintergrund aus Version 0.7 wird übernommen", () => {
  eq(sanitizeSettings({ background: { enabled: false } }).background.mode, "unsplash");
  eq(sanitizeSettings({ background: { useCustom: true, enabled: true } }).background.mode, "image");
  eq(sanitizeSettings({ background: { enabled: true } }).background.mode, "unsplash");
});
test("ältere Versionen lesen weiter enabled/useCustom", () => {
  const b = sanitizeSettings({ background: { mode: "image" } }).background;
  eq([b.enabled, b.useCustom], [false, true]);
});
test("Migration aus den losen Werten von 0.1 bis 0.4", () => {
  const m = migrateSettings({ v: 0, name: "Leon", todoistToken: "abc", pomoCfg: { focusMin: 50, rounds: 3 } });
  const s = sanitizeSettings(m.obj);
  eq(s.general.name, "Leon"); eq(s.tasks.token, "abc"); eq(s.focus.focusMin, 50); eq(s.focus.sessions, 3);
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

group("Fokus-Ablauf");
const PLAN3 = [{ type: "focus", min: 25 }, { type: "short", min: 5 }, { type: "focus", min: 25 }];
const running = (i, endsAt) => ({ steps: PLAN3, i, running: true, fresh: false, left: null, endsAt });
test("fällig ist nur eine laufende Phase ab ihrer Endzeit", () => {
  ok(!pomoDue(running(0, 1000), 999)); ok(pomoDue(running(0, 1000), 1000)); ok(pomoDue(running(0, 1000), 9e9));
  ok(!pomoDue({ ...running(0, null), running: false, left: 0 }, 9e9)); ok(!pomoDue({ steps: null, running: false }, 1)); ok(!pomoDue(null, 1));
});
test("nach Standby zählt die Session zum geplanten Ende, die Pause beginnt beim Aufwachen", () => {
  const end = 1000, wake = end + 3 * 3600 * 1000;
  const r = pomoStep(running(0, end), wake, true, true);
  eq(r.counted, { at: end, min: 25 }); eq([r.state.i, r.state.endsAt], [1, wake + 5 * 60000]);
  ok(!pomoDue(r.state, wake), "nächste Phase darf nicht sofort fällig sein");
});
test("ohne automatischen Übergang wartet die nächste Phase", () => {
  const { state } = pomoStep(running(0, 1000), 2000, true, false);
  eq([state.running, state.fresh, state.endsAt, state.left], [false, true, null, 5 * 60000]);
});
test("Pausen und übersprungene Sessions zählen nicht", () => {
  eq(pomoStep(running(1, 1000), 1000, true, true).counted, null); eq(pomoStep(running(0, 1000), 500, false, true).counted, null);
});
test("nach der letzten Session ist der Plan beendet", () => {
  const { state, counted } = pomoStep(running(2, 1000), 5000, true, true);
  eq([state.steps, state.running, state.lastDone], [null, false, { at: 1000, sessions: 2, minutes: 55 }]); eq(counted.at, 1000);
});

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
  const cfg = { scopes: ["overdue", "today"], priorities: [4], projects: [] };
  eq(filterTasks(list, cfg, TODAY).map((t) => t.id), ["a", "c"]);
  eq(filterTasks(list, { ...cfg, projects: ["p1"] }, TODAY).map((t) => t.id), ["a"]);
  eq(filterTasks(list, { ...cfg, scopes: ["overdue", "today", "week"], priorities: [1, 4] }, TODAY).length, 4);
});
test("Sortierung nach Priorität und nach Datum", () => {
  const list = [task("spät-wichtig", "2026-11-28", 4), task("früh-unwichtig", "2026-11-21", 1), task("ohne", null, 3)];
  eq(sortTasks(list, "priority").map((t) => t.id), ["spät-wichtig", "ohne", "früh-unwichtig"]);
  eq(sortTasks(list, "date").map((t) => t.id), ["früh-unwichtig", "spät-wichtig", "ohne"]);
});
test("Todoist-Abfrage", () => { eq(tdQuery(["overdue", "week", "quatsch"]), "overdue | 7 days"); });

/* ---------- Tageslinie ---------- */
group("Tageslinie");
const at = (h, m = 0, d = 25) => new Date(2026, 10, d, h, m).getTime();
test("Minuten des Tages, mehrtägige Termine werden begrenzt", () => {
  eq([dayMinute(at(9, 30), REF), dayMinute(at(23, 0, 24), REF), dayMinute(at(1, 0, 26), REF)], [570, 0, 1440]);
});
test("Termine außerhalb des Zeitraums erweitern die Linie, ganztägige nicht", () => {
  const e = (a, b, allDay = false) => ({ start: a, end: b, allDay });
  eq(dayRange([], 8, 22, REF), { from: 8, to: 22 });
  eq(dayRange([e(at(6, 30), at(7)), e(at(21), at(23, 15))], 8, 22, REF), { from: 6, to: 24 });
  eq(dayRange([e(at(0), at(0, 0, 26), true)], 8, 22, REF), { from: 8, to: 22 });
});
test("Lage auf der Linie", () => {
  const r = { from: 8, to: 22 };
  eq([dayPct(8 * 60, r), dayPct(15 * 60, r), dayPct(22 * 60, r), dayPct(0, r), dayPct(1440, r)], [0, 50, 100, 0, 100]);
});
test("Stunden: Beginn und Ende sind immer beschriftet, höchstens sieben Zahlen", () => {
  eq(dayHours({ from: 8, to: 22 }), [8, 12, 15, 18, 22]);
  for (let a = 0; a < 23; a++) for (let b = a + 1; b <= 24; b++) {
    const h = dayHours({ from: a, to: b });
    ok(h[0] === a && h[h.length - 1] === b && h.length <= 7 && h.every((x, i) => !i || x > h[i - 1]), `${a} bis ${b}: ${h}`);
  }
});
test("gleichzeitige Termine bekommen eigene Bahnen", () => {
  eq(packRows([[0, 10], [5, 15], [10, 20], [30, 40]]), [0, 1, 0, 0]); eq(packRows([[0, 10], [12, 20]], 5), [0, 1]);
});
test("Fokus-Sessions auf der Linie: laufend, pausiert, beendet", () => {
  const min = 60000, now = at(11), sp = (st) => focusSpans(st, now).map((x) => [(x.start - now) / min, (x.end - now) / min, x.current]);
  eq(sp({ steps: PLAN3, i: 0, running: true, endsAt: now + 10 * min }), [[-15, 10, true], [15, 40, false]]);
  eq(sp({ steps: PLAN3, i: 1, running: false, left: 2 * min }), [[2, 27, false]]);
  eq(sp({ steps: PLAN3, i: 0, running: false }), [[0, 25, true], [30, 55, false]]);
  eq(focusSpans({ steps: null }, now), []);
});

/* ---------- Aussehen ---------- */
group("Aussehen");
test("Akzentfarbe und Schrift werden gesetzt", () => {
  applyTheme({ accent: "blue", font: "serif" });
  const css = getComputedStyle(document.documentElement);
  eq(css.getPropertyValue("--accent").trim(), "#9CC2FF"); ok(css.getPropertyValue("--font").includes("Georgia"));
});
test("jede Akzentfarbe hat genug Kontrast zur dunklen Schrift", () => {
  const lin = (hex) => { const n = parseInt(hex.slice(1), 16); const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  eq(Object.keys(ACCENTS), ACCENT_IDS);
  for (const [id, [hex]] of Object.entries(ACCENTS)) ok((lin(hex) + .05) / (lin("#131a2c") + .05) >= 4.5, id);
});
test("Abdunklung: 0 ist aus, helle Bilder werden dunkler", () => {
  eq(shadeStops(0, 1), [0, 0, 0, 0]); eq(shadeStops(35), [.3, .12, .2, .58]);
  ok(shadeStops(35, .8).every((x, i) => x > shadeStops(35)[i])); ok(shadeStops(100, 1).every((x) => x <= .88));
  eq([hexLum("#000000"), hexLum("#ffffff"), hexLum(undefined)], [0, 1, 0]);
});

/* ---------- Ausfälle ---------- */
group("Ausfälle");
test("Stand nennt an anderen Tagen das Datum", () => {
  const now = new Date(2026, 5, 10, 18, 0).getTime();
  eq(standText(new Date(2026, 5, 10, 14, 5).getTime(), now), "Stand 14:05");
  ok(/^Stand 09\.06\.?, 14:05$/.test(standText(new Date(2026, 5, 9, 14, 5).getTime(), now)));
});
test("parallele Abrufe überschreiben sich im Zwischenspeicher nicht", async () => {
  await store.remove("testCache");
  await Promise.all(["a", "b", "c"].map((k) => changeCache("testCache", (c) => { c[k] = 1; })));
  const { testCache } = await store.get("testCache");
  await store.remove("testCache");
  eq(testCache, { a: 1, b: 1, c: 1 });
});

/* ---------- Verschlüsselter Speicher ---------- */
group("Verschlüsselter Speicher");
const rawOf = async (k) => (await chrome.storage.local.get(k))[k];
test("Werte liegen verschlüsselt und kommen unverändert zurück", async () => {
  const v = { token: "geheim-123", liste: [1, "ä€😀", null], leer: "" };
  await store.set({ testSafe: v });
  const raw = await rawOf("testSafe"), back = (await store.get(["testSafe", "gibtsNicht"]));
  await store.remove("testSafe");
  ok(safeIsSealed(raw) && !JSON.stringify(raw).includes("geheim")); eq(back, { testSafe: v });
});
test("derselbe Wert sieht jedes Mal anders aus", async () => {
  const [a, b] = [await safeSeal("x", "gleich"), await safeSeal("x", "gleich")];
  ok(a.data !== b.data && a.iv !== b.iv); eq([await safeOpen("x", a), await safeOpen("x", b)], ["gleich", "gleich"]);
});
test("der Schlüssel lässt sich nicht exportieren", async () => {
  let name = ""; try { await crypto.subtle.exportKey("raw", await safeKey()); } catch (e) { name = e.name; }
  eq(name, "InvalidAccessError");
});
test("veränderte oder unter anderem Namen abgelegte Werte gelten als nicht vorhanden", async () => {
  const a = await safeSeal("x", { n: 1 }), bad = { ...a, data: (a.data[0] === "A" ? "B" : "A") + a.data.slice(1) };
  eq([await safeOpen("x", bad), await safeOpen("y", a)], [undefined, undefined]);
});
test("Klartext früherer Versionen bleibt lesbar", async () => {
  await chrome.storage.local.set({ testSafe: { alt: true } });
  const r = await store.get("testSafe"); await store.remove("testSafe"); eq(r.testSafe, { alt: true });
});
test("Änderungen kommen entschlüsselt und in Reihenfolge an", async () => {
  const seen = []; store.onChange(() => ["testChange"], (ch) => seen.push([ch.testChange.oldValue, ch.testChange.newValue]));
  for (const n of [1, 2, 3]) await store.set({ testChange: n });
  await new Promise((r) => setTimeout(r, 200)); await store.remove("testChange"); eq(seen.slice(0, 3), [[undefined, 1], [1, 2], [2, 3]].map((x) => x));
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
