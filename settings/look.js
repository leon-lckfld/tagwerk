/* Einstellungen, Reiter Design und Hintergrund: Vorlagen, Farbthemen, Schrift, Hintergrundmodus, Farbwähler */

/* Zeigt Thema und Hintergrund aus dem Entwurf sofort hinter dem Dialog */
function livePreview() { applyTheme(D.appearance, D.background); paintBackground(D, false); }

/* Farbwähler: Palette, Farbfeld und drei Eingaben (HEX, RGB, HSL), die sich gegenseitig nachführen.
   Jede Eingabe nimmt jede CSS-Farbe an, auch Namen wie navy oder Werte wie 255, 200, 0. */
const BG_PALETTE = [
  ["#ffffff", "Weiß"], ["#f5f5f4", "Gebrochenes Weiß"], ["#f4efe6", "Creme"], ["#e7e5e4", "Hellgrau"], ["#9ca3af", "Grau"], ["#4b5563", "Schiefer"], ["#1f2937", "Anthrazit"], ["#000000", "Schwarz"],
  ["#fde2e4", "Rosé"], ["#fbcfe8", "Pink"], ["#fde68a", "Vanille"], ["#fed7aa", "Pfirsich"], ["#d9f99d", "Limette"], ["#bbf7d0", "Mint"], ["#bae6fd", "Himmel"], ["#ddd6fe", "Lavendel"],
  ["#b91c1c", "Rot"], ["#c2410c", "Orange"], ["#a16207", "Senf"], ["#15803d", "Grün"], ["#0f766e", "Petrol"], ["#1d4ed8", "Blau"], ["#1e3a8a", "Navy"], ["#6d28d9", "Violett"],
  ["#3f1d1d", "Bordeaux"], ["#3b2f2f", "Espresso"], ["#14261b", "Tannengrün"], ["#0b1f2e", "Nachtblau"], ["#1e1b3a", "Tinte"], ["#2b1055", "Aubergine"], ["#111827", "Mitternacht"], ["#020804", "Tiefschwarz"],
];
function colorPicker(bg) {
  const wrap = el("div");
  const pal = el("div", "palette");
  const swatches = BG_PALETTE.map(([hex, name]) => {
    const s = button("", () => set(hex), "");
    s.style.background = hex; s.title = `${name} (${hex})`; s.setAttribute("aria-label", name);
    s.dataset.hex = hex; pal.append(s);
    return s;
  });
  const row = el("div", "colorrow");
  const native = document.createElement("input"); native.type = "color"; native.title = "Farbe frei wählen";
  native.addEventListener("input", () => set(native.value));
  row.append(native);
  const box = (label, ph, kind) => {
    const l = el("label", "", label);
    const i = document.createElement("input"); i.type = "text"; i.placeholder = ph; i.spellcheck = false; i.autocomplete = "off";
    i.addEventListener("input", () => { const hex = parseColor(i.value, kind); i.classList.toggle("bad", !hex && !!i.value.trim()); if (hex) set(hex, i); });
    i.addEventListener("blur", () => { i.classList.remove("bad"); fill(); });
    l.append(i); row.append(l);
    return i;
  };
  const hexIn = box("HEX", "#ffffff"), rgbIn = box("RGB", "255, 255, 255"), hslIn = box("HSL", "0, 0%, 100%", "hsl");
  const fill = (skip) => {
    const hex = bg.color, [r, g, b2] = hexToRgb(hex), [h, s, l] = hexToHsl(hex);
    native.value = hex;
    if (skip !== hexIn) hexIn.value = hex;
    if (skip !== rgbIn) rgbIn.value = `${r}, ${g}, ${b2}`;
    if (skip !== hslIn) hslIn.value = `${h}, ${s}%, ${l}%`;
    swatches.forEach((sw) => sw.classList.toggle("on", sw.dataset.hex === hex));
  };
  function set(hex, from) { bg.color = hex; fill(from); livePreview(); }
  fill();
  wrap.append(section("Farbe wählen"), pal, row,
    note("Du kannst überall auch Farbnamen (navy, salmon), rgb(…) oder hsl(…) eintippen. Ist die Farbe hell, stellt Tagwerk die Schrift automatisch auf dunkel um und umgekehrt."));
  return wrap;
}


BUILD.design = function (b) {
  const live = livePreview;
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
    // Ein Farbthema bringt seinen eigenen Hintergrund mit. Foto oder eigene Farbe lassen sich danach wieder wählen.
    card.addEventListener("click", () => { D.appearance.theme = id; D.background.mode = "theme"; live(); draw(); });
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
  b.append(field("Schrift", select("appearance.font", [["theme", "Passend zum Thema"], ...Object.entries(FONTS).map(([k, v]) => [k, v[1]])], live), "DM Sans ist die Schrift aus dem Tagwerk-Logo und liegt der Erweiterung bei. Die übrigen Schriften nimmt Tagwerk von deinem Computer, das Aussehen kann je nach System leicht abweichen."));
  b.append(note("Ein Klick auf ein Farbthema stellt auch den Hintergrund auf das Thema um. Eine eigene Hintergrundfarbe, das Tagesbild oder ein eigenes Foto wählst du im Reiter Hintergrund."));
};


BUILD.background = function (b) {
  const bg = D.background;
  b.append(note("Was hinter allem liegen soll. Die Vorschau siehst du sofort hinter diesem Fenster, mit Abbrechen bleibt alles beim Alten."));
  const modes = el("div", "bgmodes");
  for (const [id, t, d] of [["theme", "Farbthema", "Hintergrund des gewählten Themas"], ["color", "Farbe", "Eine Farbe deiner Wahl"], ["unsplash", "Tagesbild", "Jeden Tag ein Foto von Unsplash"], ["image", "Eigenes Bild", "Ein Foto von deinem Computer"]]) {
    const btn = button("", () => { bg.mode = id; livePreview(); draw(); }, bg.mode === id ? "on" : "");
    btn.append(el("b", "", t), el("span", "", d));
    modes.append(btn);
  }
  b.append(modes);
  if (bg.mode === "theme") b.append(note(`Aktuell: ${D.appearance.theme === "custom" ? "Eigenes Thema" : THEMES[D.appearance.theme].name}. Das Thema wählst du im Reiter Design.`));
  if (bg.mode === "color") b.append(colorPicker(bg));
  if (bg.mode === "unsplash") {
    b.append(field("Unsplash Access Key", text("background.unsplashKey", { type: "password" }), "Kostenlos unter unsplash.com/developers. Ohne Key zeigt Tagwerk den Hintergrund des Farbthemas."));
    b.append(field("Suchbegriff (Englisch klappt am besten)", text("background.query", { placeholder: "landscape nature" })));
  }
  if (bg.mode === "image") {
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
        prev.src = url; prev.hidden = false; msg.textContent = "Bild gespeichert.";
        livePreview();
      } catch (e) { msg.textContent = "Das Bild konnte nicht gelesen werden."; }
    });
    const rm = button("Bild entfernen", async () => { await store.remove("customBg"); prev.hidden = true; msg.textContent = "Entfernt."; livePreview(); });
    const row = el("div", "inline"); row.append(file, rm, msg);
    b.append(prev, row);
  }
};


