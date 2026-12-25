/* Hintergrund: Farbthema, eigene Farbe, Tagesbild von Unsplash (einmal pro Tag) oder eigenes Bild.
   Thema und Farbe setzt applyTheme() über --bg, hier geht es nur um Fotos. */
let bgSeq = 0;

function setPhoto(url, img) {
  $("bg").style.backgroundImage = url ? `url("${url}")` : "";
  $("shade").hidden = !url; // Die Abdunklung braucht es nur über Fotos
  const credit = $("credit");
  credit.textContent = "";
  if (!img) return;
  const a = el("a", "", `Foto: ${img.author} / Unsplash`);
  a.href = safeHttpUrl(img.link); a.target = "_blank"; a.rel = "noopener";
  credit.append(a);
}

/* allowFetch = false für die Vorschau im Einstellungsdialog: dann nur, was schon im Speicher liegt */
async function paintBackground(s, allowFetch = true) {
  const seq = ++bgSeq;
  const b = s.background;
  if (b.mode === "image") {
    const { customBg } = await store.get("customBg");
    if (seq === bgSeq) setPhoto(customBg || "", null);
    return;
  }
  if (b.mode !== "unsplash") { setPhoto("", null); return; }
  const { bgCache } = await store.get("bgCache");
  if (seq !== bgSeq) return;
  if (bgCache) setPhoto(bgCache.url, bgCache); else setPhoto("", null);
  if (!allowFetch || !b.unsplashKey) return;
  if (bgCache && bgCache.date === localDay() && bgCache.query === b.query && bgCache.keyTail === b.unsplashKey.slice(-6)) return;
  try {
    const q = encodeURIComponent(b.query || "landscape nature");
    const res = await fetchT(`https://api.unsplash.com/photos/random?orientation=landscape&query=${q}&client_id=${encodeURIComponent(b.unsplashKey)}`);
    if (!res.ok) throw new Error(res.status);
    const p = await res.json();
    const img = {
      date: localDay(), query: b.query, keyTail: b.unsplashKey.slice(-6),
      url: p.urls.raw + "&w=2400&q=80&fm=jpg&fit=max", author: p.user.name,
      link: p.links.html + "?utm_source=tagwerk&utm_medium=referral",
    };
    await store.set({ bgCache: img });
    if (seq === bgSeq) setPhoto(img.url, img);
    // Unsplash-Richtlinie: Die Nutzung eines Fotos wird per Download-Ping gemeldet
    if (p.links.download_location) {
      const sep = p.links.download_location.includes("?") ? "&" : "?";
      fetch(`${p.links.download_location}${sep}client_id=${encodeURIComponent(b.unsplashKey)}`).catch(() => {});
    }
  } catch (e) { console.warn("Unsplash fehlgeschlagen", e); }
}

onRender((s) => paintBackground(s), { net: true });
