/* Einstellungen, Bereich Start: Elemente, Tageslinie, Countdowns, Uhr */
const tzList = () => { try { return Intl.supportedValuesOf("timeZone"); } catch (e) { return []; } };
const tzProblem = (v) => (validTz(v) ? "" : `Unbekannte Zeitzone: ${v}`);

BUILD.start = function () {
  const zones = document.createElement("datalist"); zones.id = "tzlist";
  for (const z of tzList()) zones.append(new Option("", z));
  const tz = input("text", S.clock.tz, "Wie Computer"); tz.setAttribute("list", "tzlist"); tz.style.width = "180px";
  tz.addEventListener("change", () => { const v = tz.value.trim(), p = tzProblem(v); say(p); if (!p) commit("clock.tz", v); });
  return [
    section("Einblenden", toggle("modules.events", "Tageslinie"), toggle("modules.tasks", "Aufgaben"), toggle("modules.focus", "Fokus-Timer")),
    section("Tageslinie", number("calendar.from", "Beginn", 0, 22, "Uhr"), number("calendar.to", "Ende", 1, 24, "Uhr"), toggle("calendar.hideAllDay", "Ganztägige Termine", { invert: true })),
    section("Countdowns", listEditor("countdown.items", 3, (it, save) => [
      rowInput(it, "label", "Name", save), rowInput(it, "date", "Datum", save, { type: "date" }),
    ], () => ({ label: "", date: "" }), "Countdown hinzufügen")),
    section("Uhr", toggle("clock.hour24", "24 Stunden"), toggle("clock.seconds", "Sekunden"), row("Zeitzone", tz),
      listEditor("clock.world", 3, (it, save) => {
        const z = rowInput(it, "tz", "Zeitzone, z. B. Asia/Tokyo", save, { check: tzProblem }); z.setAttribute("list", "tzlist");
        return [rowInput(it, "label", "Name", save), z];
      }, () => ({ tz: "", label: "" }), "Weltuhr hinzufügen"), zones),
  ];
};
