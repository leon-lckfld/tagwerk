/* Schnellnotiz in Markdown. Der Entwurf bleibt lokal. Speichern geht nach Joplin (Web Clipper) und nach Obsidian (Ordner oder Link) */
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
  const title = lines[0].replace(/^#+\s*/, "").trim().slice(0, 100) || "Notiz";
  const body = lines.length > 1 ? lines.slice(1).join("\n").trim() : "";
  const payload = { title, body };
  if (s.joplin.folderId) payload.parent_id = s.joplin.folderId;
  return jpFetch(s, "/notes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
}

/* ---------- Obsidian ---------- */
function noteTitle(text) {
  const first = text.trim().split("\n")[0] || "";
  const t = first.replace(/^#+\s*/, "").replace(/[\\/:*?"<>|#^\[\]]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  return t || "Notiz";
}
function noteWithFrontmatter(text, on) {
  if (!on) return text.trim() + "\n";
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  const stamp = `${localDay(d)}T${p(d.getHours())}:${p(d.getMinutes())}`;
  return `---\ncreated: ${stamp}\nsource: Tagwerk\n---\n\n${text.trim()}\n`;
}
async function subDir(root, path) {
  let dir = root;
  for (const part of path.split("/").map((x) => x.trim()).filter((x) => x && x !== "." && x !== "..")) dir = await dir.getDirectoryHandle(part, { create: true });
  return dir;
}
async function obsidianWrite(s, text) {
  const root = await ddGet("obsidian").catch(() => null);
  if (!root) throw new Error("Wähle zuerst in den Einstellungen (Notizen) einen Ordner für Obsidian.");
  if (!(await ddAccess(root, true))) throw new Error("Der Zugriff auf den Ordner wurde nicht erlaubt.");
  const dir = await subDir(root, s.notes.folder || "");
  const base = noteTitle(text);
  let name = `${base}.md`;
  for (let n = 1; n < 100; n++) {
    try { await dir.getFileHandle(name); } catch (e) { if (e.name === "NotFoundError") break; throw e; }
    name = `${base} (${n + 1}).md`;
  }
  const w = await (await dir.getFileHandle(name, { create: true })).createWritable();
  await w.write(noteWithFrontmatter(text, s.notes.frontmatter)); await w.close();
  return name;
}
function obsidianUri(s, text) {
  if (!s.notes.vault) throw new Error("Trage in den Einstellungen den Namen deines Vaults ein.");
  const body = noteWithFrontmatter(text, s.notes.frontmatter);
  const file = (s.notes.folder ? s.notes.folder + "/" : "") + noteTitle(text);
  const uri = `obsidian://new?vault=${encodeURIComponent(s.notes.vault)}&file=${encodeURIComponent(file)}&content=${encodeURIComponent(body)}`;
  if (uri.length > 30000) throw new Error("Die Notiz ist für den Obsidian-Link zu lang. Nutze den Ordner-Weg.");
  const a = document.createElement("a"); a.href = uri; document.body.append(a); a.click(); a.remove();
}

/* ---------- Oberfläche ---------- */
const saveDraft = debounce(() => store.set({ noteDraft: $("note-text").value }), 400);
let noteView = "edit";
function setNoteView(v) {
  noteView = v;
  $("note-text").hidden = v !== "edit";
  $("note-preview").hidden = v !== "preview";
  $("note-tab-edit").classList.toggle("on", v === "edit");
  $("note-tab-preview").classList.toggle("on", v === "preview");
  if (v === "preview") renderMarkdown($("note-text").value, $("note-preview"));
}

onRender(async (s) => {
  const { noteDraft } = await store.get("noteDraft");
  const ta = $("note-text");
  if (document.activeElement !== ta) ta.value = noteDraft || "";
  $("note-joplin").hidden = !s.joplin.token;
  $("note-obsidian").hidden = s.notes.obsidian === "off";
  const parts = [];
  if (s.joplin.token) parts.push(s.joplin.folderName ? `Joplin: ${s.joplin.folderName}` : "Joplin: Standard-Notizbuch");
  if (s.notes.obsidian === "folder") parts.push("Obsidian: Ordner" + (s.notes.folder ? ` ${s.notes.folder}` : ""));
  if (s.notes.obsidian === "uri") parts.push(`Obsidian: Vault ${s.notes.vault || "(Name fehlt)"}`);
  $("note-hint").textContent = parts.length ? parts.join(" · ") : "Speichern nach Joplin oder Obsidian richtest du in den Einstellungen ein (Reiter Notizen).";
  setNoteView(noteView);
});
$("note-text").addEventListener("input", saveDraft);
$("note-tab-edit").addEventListener("click", () => setNoteView("edit"));
$("note-tab-preview").addEventListener("click", () => setNoteView("preview"));
// Der Kasten bleibt klein, bis du hineinklickst. Verlässt der Fokus ihn, klappt er wieder zu (siehe newtab.css)
$("notes").addEventListener("focusout", (e) => { if (!$("notes").contains(e.relatedTarget)) setNoteView("edit"); });
$("note-clear").addEventListener("click", () => { $("note-text").value = ""; store.set({ noteDraft: "" }); $("note-msg").textContent = ""; setNoteView("edit"); });

async function finishNote(msg, text) {
  $("note-text").value = ""; await store.set({ noteDraft: "" }); setNoteView("edit");
  msg.textContent = text;
}
$("note-joplin").addEventListener("click", async () => {
  const ta = $("note-text"), msg = $("note-msg");
  if (!ta.value.trim()) { msg.textContent = "Die Notiz ist leer."; return; }
  msg.textContent = "Sende …";
  try { await jpSend(S, ta.value); await finishNote(msg, "In Joplin gespeichert."); }
  catch (e) { msg.textContent = /Joplin 4(0[13])/.test(e.message) ? "Joplin lehnt den Token ab." : "Joplin nicht erreichbar. Läuft Joplin und ist der Web Clipper eingeschaltet?"; }
});
$("note-obsidian").addEventListener("click", async () => {
  const ta = $("note-text"), msg = $("note-msg");
  if (!ta.value.trim()) { msg.textContent = "Die Notiz ist leer."; return; }
  msg.textContent = "Speichere …";
  try {
    if (S.notes.obsidian === "folder") { const n = await obsidianWrite(S, ta.value); await finishNote(msg, `In Obsidian gespeichert: ${n}`); }
    else { obsidianUri(S, ta.value); await finishNote(msg, "An Obsidian übergeben. Bestätige ggf. die Rückfrage deines Browsers."); }
  } catch (e) { msg.textContent = e.message || "Das Speichern in Obsidian hat nicht geklappt."; }
});
