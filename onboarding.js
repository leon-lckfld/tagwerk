/* Einführung beim ersten Start: neu einrichten oder Einstellungen importieren */
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
let D = null, stepNo = 0, mode = null; // mode: "new" | "import"

function field(label, input, hint) {
  const f = el("div", "field"); f.append(el("label", "", label), input);
  if (hint) f.append(el("div", "hint-text", hint));
  return f;
}
function inp(type, value, ph) { const i = document.createElement("input"); i.type = type; i.value = value ?? ""; if (ph) i.placeholder = ph; i.autocomplete = "off"; i.spellcheck = false; return i; }
function say(t) { $("ob-msg").textContent = t || ""; }

async function geocode(q) {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=de&format=json`);
  if (!r.ok) throw new Error("geo");
  const x = ((await r.json()).results || [])[0];
  return x ? { query: q, name: x.name, lat: x.latitude, lon: x.longitude } : null;
}
function icalUrl(u) {
  u = String(u || "").trim().replace(/^webcals?:\/\//i, "https://");
  try { const x = new URL(u); return x.protocol === "https:" || x.protocol === "http:" ? x.href : ""; } catch (e) { return ""; }
}

const STEPS = [
  { // 0 Start
    title: "Willkommen bei Tagwerk",
    build(b) {
      const logo = el("img", "ob-logo"); logo.alt = "Tagwerk";
      logo.src = document.documentElement.dataset.tone === "light" ? "logo-hell.svg" : "logo-dunkel.svg";
      b.append(logo, el("h1", "", "Willkommen bei Tagwerk"));
      b.append(el("p", "", "Dein neuer Tab mit Aufgaben, Terminen, Fokus-Timer und mehr. Die Einrichtung dauert etwa zwei Minuten, und du kannst alles später in den Einstellungen ändern."));
      const c = el("div", "ob-choices");
      const a = el("button", "ob-choice"); a.type = "button"; a.append(el("b", "", "Ich bin neu hier"), el("span", "", "Schritt für Schritt einrichten"));
      a.addEventListener("click", () => { mode = "new"; go(1); });
      const i = el("button", "ob-choice"); i.type = "button"; i.append(el("b", "", "Einstellungen importieren"), el("span", "", "Aus einer Tagwerk-Datei, zum Beispiel von einem anderen Profil"));
      i.addEventListener("click", () => { mode = "import"; go(100); });
      const fo = el("button", "ob-choice"); fo.type = "button"; fo.append(el("b", "", "Aus meinem Tagwerk-Ordner holen"), el("span", "", "Du hast schon einen Ordner mit verschlüsselten Tagwerk-Dateien, zum Beispiel unter Dokumente"));
      fo.addEventListener("click", () => { mode = "folder"; go(101); });
      c.append(a, i, fo); b.append(c);
    },
    hideNav: true,
  },
  { // 1 Name
    title: "Name",
    build(b) {
      b.append(el("h2", "", "Wie heißt du?"));
      b.append(el("p", "", "Der Name erscheint in der Begrüßung unter der Uhr. Die Uhr zeigt die Zeitzone deines Computers. Eine andere Zeitzone und bis zu drei Weltuhren stellst du später im Reiter Uhr ein."));
      const n = inp("text", D.general.name, "z. B. Leon"); n.addEventListener("input", () => { D.general.name = n.value.trim(); });
      b.append(field("Dein Name", n));
    },
  },
  { // 2 Stil
    title: "Stil",
    build(b) {
      b.append(el("h2", "", "Wähle deinen Stil"));
      b.append(el("p", "", "Farben, Schrift und die Auswahl der Elemente. Du kannst alles später in den Einstellungen unter Design ändern."));
      for (const [id, p] of Object.entries(PERSONAS)) {
        const c = el("button", "ob-choice"); c.type = "button"; c.style.cssText = "display:block;width:100%;margin-bottom:8px";
        c.append(el("b", "", p.name), el("span", "", p.desc));
        c.addEventListener("click", () => { applyPersona(D, id); applyTheme(D.appearance, D.background); say(`${p.name} gewählt.`); });
        b.append(c);
      }
    },
  },
  { // 3 Aufgaben
    title: "Aufgaben",
    build(b) {
      b.append(el("h2", "", "Todoist-Aufgaben"));
      b.append(el("p", "", "Tagwerk zeigt deine Aufgaben, du hakst sie mit einem Klick ab und kannst neue schnell eintippen. Dazu gibt es die Hauptaufgabe des Tages: Du schreibst sie selbst (sie wird in Todoist für heute mit Priorität 1 angelegt) oder markierst eine Aufgabe mit dem Stern."));
      const t = inp("password", D.tasks.token, "API-Token einfügen"); t.addEventListener("input", () => { D.tasks.token = t.value.trim(); });
      b.append(field("Todoist API-Token", t, "In Todoist: Profilbild, Einstellungen, Integrationen, Entwickler. Filter für Priorität, Fälligkeit und Projekte findest du später in den Einstellungen."));
    },
  },
  { // 4 Kalender
    title: "Kalender",
    build(b) {
      b.append(el("h2", "", "Kalender"));
      b.append(el("p", "", "Tagwerk zeigt die heutigen Termine und liest nur, es ändert nie etwas. Dafür brauchst du die geheime iCal-Adresse deines Kalenders. Sie funktioniert mit Google, Proton, Outlook, Nextcloud und anderen."));
      const s = D.calendar.sources[0] || (D.calendar.sources[0] = { name: "Kalender", url: "" });
      const u = inp("text", s.url, "https://… oder webcal://…"); u.addEventListener("input", () => { s.url = u.value.trim(); });
      b.append(field("iCal-Link", u, "Google: Kalendereinstellungen, Kalender integrieren, Geheime Adresse im iCal-Format. Proton: Kalender teilen, Link zum Abonnieren in einer anderen App. Beim Weiterklicken fragt der Browser einmal nach dem Zugriff."));
    },
    async leave() {
      const url = icalUrl(D.calendar.sources[0] && D.calendar.sources[0].url);
      if (!url) { D.calendar.sources = []; return true; }
      const origin = new URL(url).origin + "/*";
      if (await chrome.permissions.contains({ origins: [origin] })) return true;
      const ok = await chrome.permissions.request({ origins: [origin] });
      if (!ok) say("Ohne diese Erlaubnis kann der Kalender nicht geladen werden. Du kannst auch Überspringen.");
      return ok;
    },
  },
  { // 5 Wetter
    title: "Wetter",
    build(b) {
      b.append(el("h2", "", "Wetter"));
      b.append(el("p", "", "Aktuelles Wetter, Ausblick auf die nächsten Stunden sowie Sonnenauf- und -untergang. Bis zu drei Orte sind möglich, weitere trägst du später in den Einstellungen ein."));
      const p = inp("text", D.weather.places[0] ? D.weather.places[0].query : "", "z. B. Hamburg"); p.id = "ob-place";
      b.append(field("Ort", p));
    },
    async leave() {
      const q = $("ob-place").value.trim();
      if (!q) { D.weather.places = []; return true; }
      try {
        const g = await geocode(q);
        if (!g) { say("Ort nicht gefunden. Bitte genauer schreiben."); return false; }
        D.weather.places = [g];
      } catch (e) { say("Die Ortssuche ist gerade nicht erreichbar."); return false; }
      return true;
    },
  },
  { // 5 Fokus
    title: "Fokus",
    build(b) {
      b.append(el("h2", "", "Fokus-Timer"));
      b.append(el("p", "", "Der Timer sitzt oben links und wird beim Start hervorgehoben. Du planst nach Anzahl der Sessions oder nach Gesamtzeit, Pausen gibt es nur zwischen den Sessions. Dazu gibt es Sounds, eine Statistik und einen Knopf für Freedom. Eine Spotify-Playlist kann automatisch mitlaufen (Einrichtung später im Reiter Musik)."));
      const row = el("div", "row3");
      for (const [label, key, min, max] of [["Sessions", "sessions", 1, 20], ["Minuten pro Session", "focusMin", 5, 120], ["Minuten Pause", "breakMin", 1, 60]]) {
        const i = inp("number", D.focus[key]); i.min = min; i.max = max;
        i.addEventListener("input", () => { const n = Math.round(Number(i.value)); if (Number.isFinite(n)) D.focus[key] = Math.min(max, Math.max(min, n)); });
        row.append(field(label, i));
      }
      b.append(row);
    },
  },
  { // 6 Extras
    title: "Extras",
    build(b) {
      b.append(el("h2", "", "Notizen, Countdown und Hintergrund"));
      b.append(el("p", "", "Alles optional. Notizen kannst du später mit Joplin verbinden, Countdowns und ein eigenes Bild stellst du in den Einstellungen ein."));
      const it = D.countdown.items[0] || (D.countdown.items[0] = { label: "", date: "" });
      const l = inp("text", it.label, "z. B. Abgabe"); l.addEventListener("input", () => { it.label = l.value.trim(); });
      const d = inp("date", it.date); d.addEventListener("input", () => { it.date = d.value; });
      const row = el("div", "row3"); row.style.gridTemplateColumns = "2fr 1fr"; row.append(field("Erster Countdown (Name)", l), field("Datum", d));
      b.append(row);
      const k = inp("password", D.background.unsplashKey, "Access Key einfügen"); k.addEventListener("input", () => { D.background.unsplashKey = k.value.trim(); if (D.background.unsplashKey) D.background.mode = "unsplash"; });
      b.append(field("Unsplash Access Key für das Tagesbild", k, "Von unsplash.com/developers, kostenlos."));
    },
  },
  { // 7 Fertig
    title: "Fertig",
    last: true,
    build(b) {
      b.append(el("h1", "", "Fertig"));
      b.append(el("p", "", "Tagwerk ist eingerichtet. Ein paar Tipps:"));
      const ul = el("ul", "ob-list");
      for (const t of [
        ["F", "startet, pausiert und setzt den Fokus-Timer fort"],
        ["T", "springt in die Schnelleingabe für Aufgaben"],
        ["N", "öffnet die Notiz"],
        ["H", "setzt die Hauptaufgabe des Tages"],
        ["I", "zeigt die Fokus-Statistik"],
        [",", "öffnet die Einstellungen"],
      ]) { const li = el("li"); const k = el("code", "", t[0]); li.append(k, " " + t[1]); ul.append(li); }
      b.append(ul);
      b.append(el("p", "hint-text", "Die Kürzel gelten nur, wenn du nicht in einem Textfeld tippst, und sind in den Einstellungen änderbar. Dort findest du auch Export, Import, den verschlüsselten Tagwerk-Ordner und alle Filter."));
    },
  },
];

/* Weg über den Tagwerk-Ordner */
function buildFolder(b) {
  b.append(el("h2", "", "Aus dem Tagwerk-Ordner holen"));
  b.append(el("p", "", "Wähle den Ordner, in dem deine Tagwerk-Dateien liegen, zum Beispiel Dokumente/Tagwerk. Tagwerk kann nicht von selbst in deinen Ordnern nachsehen, deshalb zeigst du ihn einmal."));
  if (!ddSupported()) {
    b.append(el("p", "hint-text", "Dein Browser blockiert den Ordnerzugriff. In Brave öffnest du brave://flags, aktivierst File System Access API und startest Brave neu. Alternativ geht der Weg über eine Einstellungsdatei."));
    window.__doImport = async () => { say("Der Ordnerzugriff ist in diesem Browser nicht verfügbar."); return false; };
    return;
  }
  const pw = inp("password", "", "Passwort für den Tagwerk-Ordner"); const pwf = field("Passwort", pw, "Das ist dein eigenes Passwort für die Dateien, kein Konto-Passwort. Es verlässt deinen Computer nicht."); pwf.hidden = true;
  const st = el("div", "status");
  let picked = null;
  const pick = el("button", "ob-choice"); pick.type = "button"; pick.append(el("b", "", "Ordner wählen"), el("span", "", "Die Auswahl öffnet sich in Dokumenten"));
  pick.addEventListener("click", async () => {
    say("");
    try {
      picked = await ddPickAndRead();
      const info = vaultInfo(picked.file);
      if (!info.valid) { picked = null; say("In diesem Ordner liegt keine gültige Tagwerk-Datei."); return; }
      pwf.hidden = !info.encrypted;
      st.textContent = `Gefunden in ${picked.dir.name}.` + (info.encrypted ? " Die Dateien sind verschlüsselt, bitte Passwort eingeben." : "");
    } catch (e) { if (e.name !== "AbortError") say(e.message); }
  });
  b.append(pick, st, pwf);
  window.__doImport = async () => {
    if (!picked) { say("Bitte zuerst den Ordner wählen."); return false; }
    try {
      const r = await vaultUnpack(picked.file, pw.value);
      await saveSettings(r.settings);
      await ddAdopt(picked.dir, pw.value);
      return true;
    } catch (e) { say(e.message === "PASSWORD_REQUIRED" ? "Bitte Passwort eingeben." : e.message === "WRONG_PASSWORD" ? "Falsches Passwort." : e.message); return false; }
  };
}

/* Import-Weg */
function buildImport(b) {
  b.append(el("h2", "", "Einstellungen importieren"));
  b.append(el("p", "", "Wähle eine Tagwerk-Einstellungsdatei. Ist sie mit einem Passwort geschützt, fragt Tagwerk danach."));
  const f = document.createElement("input"); f.type = "file"; f.accept = ".json,application/json";
  const pw = inp("password", "", "Passwort der Datei"); const pwf = field("Passwort", pw); pwf.hidden = true;
  let parsed = null;
  f.addEventListener("change", async () => {
    say(""); parsed = null; pwf.hidden = true;
    if (!f.files[0]) return;
    try {
      parsed = JSON.parse(await f.files[0].text());
      const info = vaultInfo(parsed);
      if (!info.valid) { say("Das ist keine Tagwerk-Einstellungsdatei."); parsed = null; return; }
      pwf.hidden = !info.encrypted;
      say(info.encrypted ? "Die Datei ist verschlüsselt. Bitte Passwort eingeben." : "Datei bereit.");
    } catch (e) { say("Die Datei konnte nicht gelesen werden."); }
  });
  b.append(field("Datei", f), pwf);
  window.__doImport = async () => {
    if (!parsed) { say("Bitte zuerst eine Datei wählen."); return false; }
    try {
      const r = await vaultUnpack(parsed, pw.value);
      await saveSettings(r.settings);
      return true;
    } catch (e) { say(e.message === "PASSWORD_REQUIRED" ? "Bitte Passwort eingeben." : e.message === "WRONG_PASSWORD" ? "Falsches Passwort." : e.message); return false; }
  };
  b.append(el("p", "hint-text", "Hinweis: Beim ersten Mal fragt der Browser für Kalender-Links nochmals nach dem Zugriff. Öffne dazu die Einstellungen und speichere den Kalender erneut."));
}

function render() {
  const b = $("ob-step"); b.innerHTML = ""; say("");
  const imp = stepNo >= 100;
  if (stepNo === 101) buildFolder(b); else if (imp) buildImport(b); else STEPS[stepNo].build(b);
  const total = STEPS.length - 1;
  $("ob-bar").style.width = imp ? "50%" : `${Math.round((stepNo / total) * 100)}%`;
  const s = imp ? null : STEPS[stepNo];
  $("ob-back").hidden = stepNo === 0;
  $("ob-skip").hidden = imp || !s || s.last || s.hideNav || STEPS[stepNo].title === "Name";
  $("ob-next").hidden = !!(s && s.hideNav);
  $("ob-next").textContent = imp ? (stepNo === 101 ? "Übernehmen" : "Importieren") : s.last ? "Neuen Tab öffnen" : "Weiter";
}
function go(n) { stepNo = n; render(); window.scrollTo(0, 0); }

async function finish() {
  await chrome.storage.local.set({ onboarded: true });
  location.href = "newtab.html";
}
async function persist() { await saveSettings(D); }

$("ob-next").addEventListener("click", async () => {
  say("");
  if (stepNo >= 100) { if (await window.__doImport()) await finish(); return; }
  const s = STEPS[stepNo];
  if (s.leave && !(await s.leave())) return;
  if (s.last) { await persist(); await finish(); return; }
  await persist();
  go(stepNo + 1);
});
$("ob-skip").addEventListener("click", () => {
  say("");
  if (STEPS[stepNo].title === "Kalender") D.calendar.sources = []; // ohne Erlaubnis nichts übernehmen
  go(stepNo + 1);
});
$("ob-back").addEventListener("click", () => go(stepNo >= 100 ? 0 : stepNo - 1));

(async () => { D = await loadSettings(); applyTheme(D.appearance, D.background); render(); })();
