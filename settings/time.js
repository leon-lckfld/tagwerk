/* Einstellungen, Reiter Uhr, Fokus und Sounds, Countdown */

BUILD.clock = function (b) {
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
};


BUILD.focus = function (b) {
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
  b.append(section("Fokusmodus"));
  b.append(check("focus.focusMode", "Beim Start einer Session auf eine ruhige Vollbild-Ansicht wechseln"));
  b.append(note("Der Fokusmodus zeigt den Timer groß, deine Aufgabe, was du heute geschafft hast und deinen nächsten Termin. Spotify bleibt sichtbar. Mit Verkleinern kommst du jederzeit zur normalen Seite zurück."));
  b.append(check("focus.lockTask", "Aufgabe festhalten: Während einer Session erst nach dem Abhaken eine neue wählen"));
  b.append(field("Atempause", select("focus.breathing", [["off", "Aus"], ["manual", "Nur auf Knopfdruck"], ["suggest", "Nach jeder Session vorschlagen"]]), "Eine Minute ruhig atmen: 4 Sekunden ein, 6 Sekunden aus. Standardmäßig aus."));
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
};


BUILD.countdown = function (b) {
  b.append(note("Bis zu drei Daten, auf die du hinarbeitest. Sie erscheinen unter der Uhr."));
  b.append(listEditor("countdown.items", 3, (it) => {
    const d = document.createElement("input"); d.type = "date"; d.value = it.date || "";
    d.addEventListener("input", () => { it.date = d.value; });
    return [rowInput(it, "label", "Name, z. B. Abgabe Masterarbeit", "wide"), d];
  }, () => ({ label: "", date: "" }), "+ Countdown hinzufügen"));
};


