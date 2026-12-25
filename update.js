/* Update-Hinweis: Fragt höchstens einmal am Tag bei GitHub nach der neuesten Release-Nummer */
const UPDATE_REPO = "leon-lckfld/tagwerk"; // Wer die Erweiterung forkt, trägt hier sein eigenes Repo ein
const UPDATE_TTL = 24 * 60 * 60 * 1000;

function verParts(v) {
  const m = /^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?/.exec(String(v || "").trim());
  return m ? [+m[1], +(m[2] || 0), +(m[3] || 0)] : null;
}
function verNewer(a, b) {
  for (let i = 0; i < 3; i++) { if (a[i] !== b[i]) return a[i] > b[i]; }
  return false;
}

async function checkUpdate(s) {
  const hint = $("update-hint");
  hint.hidden = true;
  hint.textContent = "";
  if (!s.general.updateCheck) return;
  const o = await store.get(["updateCache", "updateDismissed"]);
  let c = o.updateCache;
  if (!c || Date.now() - c.ts > UPDATE_TTL) {
    try {
      const res = await fetchT(`https://api.github.com/repos/${UPDATE_REPO}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } });
      const j = res.ok ? await res.json() : {}; // Repo privat oder kein Release: dann gibt es keinen Hinweis
      c = { ts: Date.now(), tag: j.tag_name || null, url: j.html_url || null };
      await store.set({ updateCache: c });
    } catch (e) { /* offline: beim nächsten neuen Tab wieder versuchen */ }
    if (!c) return;
  }
  const latest = verParts(c.tag), current = verParts(chrome.runtime.getManifest().version);
  if (!latest || !current || !verNewer(latest, current)) return;
  if (!c.url || !c.url.startsWith(`https://github.com/${UPDATE_REPO}/`)) return;
  if (o.updateDismissed === c.tag) return;
  const a = el("a", "", `Neue Version ${latest.join(".")} verfügbar`);
  a.href = c.url; a.target = "_blank"; a.rel = "noopener";
  const x = el("button", "hint-x", "×");
  x.title = "Hinweis ausblenden";
  x.addEventListener("click", async () => { await store.set({ updateDismissed: c.tag }); hint.hidden = true; });
  hint.append(a, x);
  hint.hidden = false;
}
onRender((s) => checkUpdate(s), { net: true });

if (typeof module !== "undefined") module.exports = { verParts, verNewer };
