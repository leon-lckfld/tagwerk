/* Schnellnotiz. Der Entwurf bleibt lokal, auf Wunsch geht die Notiz per Joplin Web Clipper in dein Joplin */
const jpBase = (s) => `http://127.0.0.1:${s.joplin.port}`;

async function jpFetch(s, path, opts = {}) {
  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`${jpBase(s)}${path}${sep}token=${encodeURIComponent(s.joplin.token)}`, opts);
  if (!res.ok) throw new Error("Joplin " + res.status);
  return res.json();
}
async function jpFolders(s) {
  const out = [];
  for (let page = 1; page <= 10; page++) {
    const r = await jpFetch(s, `/folders?fields=id,title&limit=100&page=${page}`);
    out.push(...(r.items || []));
    if (!r.has_more) break;
  }
  return out.sort((a, b) => a.title.localeCompare(b.title));
}
async function jpSend(s, text) {
  const lines = text.trim().split("\n");
  const title = lines[0].trim().slice(0, 100) || "Notiz";
  const body = lines.length > 1 ? lines.slice(1).join("\n").trim() : "";
  const payload = { title, body };
  if (s.joplin.folderId) payload.parent_id = s.joplin.folderId;
  return jpFetch(s, "/notes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
}

const saveDraft = debounce(() => store.set({ noteDraft: $("note-text").value }), 400);

onRender(async (s) => {
  const { noteDraft } = await store.get("noteDraft");
  const ta = $("note-text");
  if (document.activeElement !== ta) ta.value = noteDraft || "";
  $("note-joplin").hidden = !s.joplin.token;
  $("note-hint").textContent = s.joplin.token ? (s.joplin.folderName ? `Joplin: ${s.joplin.folderName}` : "Joplin: Standard-Notizbuch") : "Joplin ist nicht verbunden (siehe Einstellungen, Reiter Notizen).";
});
$("note-text").addEventListener("input", saveDraft);
$("note-clear").addEventListener("click", () => { $("note-text").value = ""; store.set({ noteDraft: "" }); $("note-msg").textContent = ""; });
$("note-joplin").addEventListener("click", async () => {
  const ta = $("note-text"), msg = $("note-msg");
  if (!ta.value.trim()) { msg.textContent = "Die Notiz ist leer."; return; }
  msg.textContent = "Sende …";
  try {
    await jpSend(S, ta.value);
    ta.value = ""; await store.set({ noteDraft: "" });
    msg.textContent = "In Joplin gespeichert.";
  } catch (e) {
    msg.textContent = /Joplin 4(0[13])/.test(e.message) ? "Joplin lehnt den Token ab." : "Joplin nicht erreichbar. Läuft Joplin und ist der Web Clipper eingeschaltet?";
  }
});
