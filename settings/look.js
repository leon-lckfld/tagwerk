/* Einstellungen, Bereich Aussehen: Hintergrundbild, Akzentfarbe, Schrift */
async function saveOwnImage(file) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 2560 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
    const url = cv.toDataURL("image/jpeg", 0.85);
    await store.set({ customBg: url, customBgLum: await imageLum(url) });
    say("");
    await paintBackground(S);
    drawSettings(true);
  } catch (e) { say("Das Bild konnte nicht gelesen werden."); }
}

BUILD.look = function () {
  const own = S.background.mode === "image";
  const file = input("file"); file.accept = "image/*"; file.hidden = true;
  file.addEventListener("change", () => { if (file.files[0]) saveOwnImage(file.files[0]); });
  const source = picks("background.mode", "Quelle des Hintergrundbilds", [["unsplash", "Tagesbild", ""], ["image", "Eigenes Bild", ""]], "pic", () => drawSettings(true));
  store.get(["bgCache", "customBg"]).then(({ bgCache, customBg }) => {
    const [day, mine] = $$("i", source);
    day.style.backgroundImage = `url("${bgCache ? bgCache.url.replace("w=2400", "w=400") : DEFAULT_BG}")`;
    if (customBg) mine.style.backgroundImage = `url("${customBg}")`;
  });
  return [
    section("Hintergrund", source,
      ...(own ? [btns(button("Bild wählen", () => file.click()), file), note("Das Bild bleibt in diesem Browser-Profil. Export und Tagwerk-Ordner enthalten es nicht.")]
        : [text("background.query", "Motiv", { placeholder: "landscape nature", width: 190 }), ...(S.background.unsplashKey ? [] : [note("Für ein neues Bild pro Tag fehlt noch der Zugang zu Unsplash, siehe Dienste.")])]),
      slider("background.dim", "Abdunkeln", (v) => applyShade(v, bgLum))),
    section("Akzentfarbe", picks("appearance.accent", "Akzentfarbe", Object.entries(ACCENTS).map(([k, [hex, name]]) => [k, name, hex]), "accent")),
    section("Schrift", select("appearance.font", "Schriftart", Object.entries(FONTS).map(([k, v]) => [k, v[1]]))),
  ];
};
