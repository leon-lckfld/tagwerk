/* Tagesbild von Unsplash, einmal pro Tag */
function applyBg(img) {
  if (!img) return;
  $("bg").style.backgroundImage = `url("${img.url}")`;
  const credit = $("credit");
  credit.innerHTML = "";
  const a = el("a", "", `Foto: ${img.author} / Unsplash`);
  a.href = img.link; a.target = "_blank"; a.rel = "noopener";
  credit.append(a);
}

onRender(async (s) => {
  const b = s.background;
  if (b.useCustom) {
    const { customBg } = await store.get("customBg");
    if (customBg) { $("bg").style.backgroundImage = `url("${customBg}")`; $("credit").textContent = ""; return; }
  }
  if (!b.enabled) { $("bg").style.backgroundImage = ""; $("credit").textContent = ""; return; }
  const { bgCache } = await store.get("bgCache");
  if (bgCache) applyBg(bgCache);
  if (!b.unsplashKey) return;
  if (bgCache && bgCache.date === localDay() && bgCache.query === b.query && bgCache.keyTail === b.unsplashKey.slice(-6)) return;
  try {
    const q = encodeURIComponent(b.query || "landscape nature");
    const res = await fetch(`https://api.unsplash.com/photos/random?orientation=landscape&query=${q}&client_id=${b.unsplashKey}`);
    if (!res.ok) throw new Error(res.status);
    const p = await res.json();
    const img = {
      date: localDay(), query: b.query, keyTail: b.unsplashKey.slice(-6),
      url: p.urls.raw + "&w=2400&q=80&fm=jpg&fit=max", author: p.user.name,
      link: p.links.html + "?utm_source=tagwerk&utm_medium=referral",
    };
    await store.set({ bgCache: img });
    applyBg(img);
    // Unsplash-Richtlinie: Die Nutzung eines Fotos wird per Download-Ping gemeldet
    if (p.links.download_location) {
      const sep = p.links.download_location.includes("?") ? "&" : "?";
      fetch(`${p.links.download_location}${sep}client_id=${b.unsplashKey}`).catch(() => {});
    }
  } catch (e) { console.warn("Unsplash fehlgeschlagen", e); }
});
