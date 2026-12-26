/* Einstellungen, Bereich Fokus: Zeiten, Ablauf, Klänge */
BUILD.focus = function () {
  const plan = note(""), upd = () => { plan.textContent = describePlan(buildPlan(S.focus)); };
  upd();
  const sound = (key, label) => {
    const play = el("button", "ibtn"); play.type = "button"; setIcon(play, "play", `${label}: anhören`);
    play.addEventListener("click", (e) => { e.preventDefault(); playSound(S.focus[key], S.focus.volume); });
    return select(`focus.${key}`, label, Object.entries(SOUND_LABELS), { extra: play });
  };
  return [
    section("Zeiten",
      select("focus.mode", "Planen nach", [["sessions", "Sessions"], ["total", "Gesamtzeit"]], { after: () => drawSettings(true) }),
      S.focus.mode === "sessions" ? number("focus.sessions", "Sessions", 1, 20, "", upd) : number("focus.totalMin", "Gesamtzeit", 10, 720, "min", upd),
      number("focus.focusMin", "Fokus", 5, 120, "min", upd), number("focus.breakMin", "Pause", 1, 60, "min", upd),
      number("focus.longBreakMin", "Lange Pause", 1, 90, "min", upd), number("focus.longEvery", "Lange Pause nach (0 = nie)", 0, 12, "Sessions", upd), plan),
    section("Ablauf",
      toggle("focus.autoNext", "Automatisch weiter"), toggle("focus.notify", "Benachrichtigung"),
      toggle("focus.focusMode", "Fokusmodus beim Start"), toggle("focus.lockTask", "Aufgabe bis zum Abhaken festhalten"),
      select("focus.breathing", "Atempause", [["off", "Aus"], ["manual", "Auf Knopfdruck"], ["suggest", "Nach jeder Session"]])),
    section("Klänge", sound("soundSession", "Session zu Ende"), sound("soundBreak", "Pause zu Ende"), sound("soundDone", "Alles geschafft"), slider("focus.volume", "Lautstärke")),
  ];
};
