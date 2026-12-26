/* Hintergrund: Tagesbild von Unsplash (einmal pro Tag) oder eigenes Bild.
   Ohne Bild oder ohne Netz zeigt Tagwerk wallpaper.jpg, damit nie eine leere Fläche bleibt. */
const DEFAULT_BG = "wallpaper.jpg";
let bgSeq = 0, bgLum = 0;

function setPhoto(url, img, lum = 0) {
  const src = url || DEFAULT_BG;
  const bg = $("bg");
  bgLum = lum;
  applyShade(S.background.dim, bgLum);
  if (bg.dataset.src !== src) {
    bg.dataset.src = src;
    bg.style.backgroundImage = `url("${src}")`;
    if (url) {
      const probe = new Image();
      probe.onerror = () => { if (bg.dataset.src === src) setPhoto("", null); };
      probe.src = src;
    }
  }
  const credit = $("credit");
  credit.textContent = "";
  if (!img) return;
  const a = el("a", "", `Foto: ${img.author} / Unsplash`);
  a.href = safeHttpUrl(img.link); a.target = "_blank"; a.rel = "noopener";
  credit.append(a);
}

/* Durchschnittliche Helligkeit eines eigenen Bildes (data:-Adresse) von 0 bis 1 */
async function imageLum(url) {
  try {
    const img = new Image(); img.src = url; await img.decode();
    const cv = document.createElement("canvas"); cv.width = cv.height = 8;
    const ctx = cv.getContext("2d"); ctx.drawImage(img, 0, 0, 8, 8);
    const d = ctx.getImageData(0, 0, 8, 8).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2];
    return Math.round((sum / 64 / 255) * 100) / 100;
  } catch (e) { return 0; }
}

async function paintBackground(s) {
  const seq = ++bgSeq;
  const b = s.background;
  if (b.mode === "image") {
    const { customBg, customBgLum } = await store.get(["customBg", "customBgLum"]);
    if (seq !== bgSeq) return;
    setPhoto(customBg || "", null, customBgLum || 0);
    if (customBg && customBgLum === undefined) { // vor dem neuen Design gespeichert
      const lum = await imageLum(customBg);
      await store.set({ customBgLum: lum });
      if (seq === bgSeq) setPhoto(customBg, null, lum);
    }
    return;
  }
  const { bgCache } = await store.get("bgCache");
  if (seq !== bgSeq) return;
  if (bgCache) setPhoto(bgCache.url, bgCache, hexLum(bgCache.color)); else setPhoto("", null);
  if (!b.unsplashKey) return;
  if (bgCache && bgCache.date === localDay() && bgCache.query === b.query && bgCache.keyTail === b.unsplashKey.slice(-6)) return;
  try {
    const q = encodeURIComponent(b.query || "landscape nature");
    const res = await fetchT(`https://api.unsplash.com/photos/random?orientation=landscape&query=${q}&client_id=${encodeURIComponent(b.unsplashKey)}`);
    if (!res.ok) throw new Error(res.status);
    const p = await res.json();
    const img = {
      date: localDay(), query: b.query, keyTail: b.unsplashKey.slice(-6),
      url: p.urls.raw + "&w=2400&q=80&fm=jpg&fit=max", author: p.user.name, color: p.color,
      link: p.links.html + "?utm_source=tagwerk&utm_medium=referral",
    };
    await store.set({ bgCache: img });
    if (seq === bgSeq) setPhoto(img.url, img, hexLum(img.color));
    // Unsplash-Richtlinie: Die Nutzung eines Fotos wird per Download-Ping gemeldet
    if (p.links.download_location) {
      const sep = p.links.download_location.includes("?") ? "&" : "?";
      fetch(`${p.links.download_location}${sep}client_id=${encodeURIComponent(b.unsplashKey)}`).catch(() => {});
    }
  } catch (e) { console.warn("Unsplash fehlgeschlagen", e); }
}

onRender((s) => paintBackground(s), { net: true, on: ["background"] });
