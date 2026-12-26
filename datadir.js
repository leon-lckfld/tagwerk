/* Tagwerk-Datenordner: Einstellungen und Statistik liegen verschlüsselt in einem Ordner auf deinem Computer.
   Nutzt die File System Access API (in Brave nur mit aktiviertem Flag). Ohne DOM-Abhängigkeiten, damit auch die Einführung sie nutzen kann. */
const DD_DB = "tagwerk-sync";
const DD_SETTINGS = "tagwerk-einstellungen.json";
const DD_STATS = "tagwerk-statistik.json";
const ddSupported = () => typeof window !== "undefined" && typeof window.showDirectoryPicker === "function";

function ddIdb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DD_DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function ddGet(k) {
  const db = await ddIdb();
  return new Promise((res, rej) => { const q = db.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
}
async function ddSet(k, v) {
  const db = await ddIdb();
  return new Promise((res, rej) => { const t = db.transaction("kv", "readwrite"); if (v === undefined) t.objectStore("kv").delete(k); else t.objectStore("kv").put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); });
}
/* Das Passwort bleibt über den Browserneustart gemerkt. Es liegt verschlüsselt in IndexedDB, der Schlüssel dazu
   lässt sich über die Browser-Schnittstellen nicht auslesen. Das verhindert Klartext auf der Festplatte,
   schützt aber nicht vor jemandem mit Zugriff auf das ganze Browser-Profil. */
const ddPw = {
  async get() {
    const box = await ddGet("pw").catch(() => null);
    if (box) {
      try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: box.iv }, box.key, box.data)); }
      catch (e) { /* unlesbar: neu fragen */ }
    }
    const { ddPw: old } = await chrome.storage.session.get("ddPw"); // von Versionen bis 0.10.0
    if (old) await ddPw.set(old);
    return old || "";
  },
  async set(pw) {
    const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    await ddSet("pw", { key, iv, data: await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(pw)) });
    await chrome.storage.session.remove("ddPw");
  },
  async clear() { await ddSet("pw", undefined); await chrome.storage.session.remove("ddPw"); },
};
/* code: "access" (Ordnerzugriff erneuern), "pw-missing", "pw-wrong" oder leer */
const ddStatus = (msg, ok = true, code = "") => store.set({ ddStatus: { msg, ok, code, ts: Date.now() } });

async function ddAccess(h, ask) {
  const o = { mode: "readwrite" };
  if ((await h.queryPermission(o)) === "granted") return true;
  return ask ? (await h.requestPermission(o)) === "granted" : false;
}
async function ddPick(key) {
  const h = await showDirectoryPicker({ id: key, mode: "readwrite", startIn: "documents" });
  if (!(await ddAccess(h, true))) throw new Error("Zugriff auf den Ordner wurde nicht erlaubt.");
  return h;
}
async function ddReadText(dir, name) {
  try { return await (await (await dir.getFileHandle(name)).getFile()).text(); }
  catch (e) { if (e.name === "NotFoundError") return null; throw e; }
}
async function ddWrite(dir, name, text) {
  const w = await (await dir.getFileHandle(name, { create: true })).createWritable();
  await w.write(text); await w.close();
}
async function ddProfileId() {
  const { profileId } = await store.get("profileId");
  if (profileId) return profileId;
  const id = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, "0")).join("");
  await store.set({ profileId: id });
  return id;
}

/* Statistik: jedes Profil schreibt seinen eigenen Teil, die anderen Teile werden zur Anzeige addiert */
async function ddSyncStats(dir, pw) {
  const raw = await ddReadText(dir, DD_STATS);
  let data = { profiles: {} };
  let file = null;
  if (raw) { file = JSON.parse(raw); data = await vaultOpen(file, pw, "stats"); }
  const pid = await ddProfileId();
  const { focusLog = {}, doneLog = {} } = await store.get(["focusLog", "doneLog"]);
  const mine = JSON.stringify(data.profiles[pid] || {});
  data.profiles[pid] = { log: focusLog, done: doneLog };
  const log = {}, done = {};
  for (const [id, p] of Object.entries(data.profiles)) {
    if (id === pid) continue;
    for (const [d, x] of Object.entries(p.log || {})) { const c = log[d] || { s: 0, m: 0 }; log[d] = { s: c.s + x.s, m: c.m + x.m }; }
    for (const [d, list] of Object.entries(p.done || {})) done[d] = [...(done[d] || []), ...list];
  }
  await store.set({ statsOthers: { log, done } });
  if (JSON.stringify(data.profiles[pid]) !== mine) await ddWrite(dir, DD_STATS, JSON.stringify(await vaultSeal(data, pw, "stats", Date.now(), vaultSaltOf(file))));
}

/* Gleicht Einstellungen und Statistik ab. Gibt "pulled", "pushed" oder "same" zurück */
let ddBusy = false;
async function ddSyncNow(ask = false) {
  if (ddBusy) return "same";
  const dir = await ddGet("dir").catch(() => null);
  if (!dir) return "same";
  ddBusy = true;
  try {
    if (!(await ddAccess(dir, ask))) { await ddStatus("Zugriff auf den Ordner muss erneuert werden. Klicke hier.", false, "access"); return "same"; }
    const pw = await ddPw.get();
    if (!pw) { await ddStatus("Passwort für den Tagwerk-Ordner wird benötigt. Klicke hier.", false, "pw-missing"); return "same"; }
    const local = await loadSettings();
    let remote = null;
    const raw = await ddReadText(dir, DD_SETTINGS);
    if (raw && raw.trim()) {
      try { const f = JSON.parse(raw); remote = { f, ...(await vaultUnpack(f, pw)) }; }
      catch (e) { const wrong = e.message === "WRONG_PASSWORD"; await ddStatus(wrong ? "Das Passwort passt nicht zu den Dateien im Tagwerk-Ordner. Klicke hier." : e.message, false, wrong ? "pw-wrong" : ""); return "same"; }
    }
    let result = "same";
    const rt = remote ? (remote.f.updatedAt || 0) : -1, lt = local.meta.updatedAt || 0;
    if (remote && rt > lt) { await saveSettings(remote.settings, { touch: false }); result = "pulled"; }
    else if (!remote || lt > rt) { await ddWrite(dir, DD_SETTINGS, JSON.stringify(await vaultPack(local, pw, remote ? vaultSaltOf(remote.f) : ""), null, 1)); result = "pushed"; }
    await ddSyncStats(dir, pw);
    await ddStatus(result === "pulled" ? "Aus dem Ordner übernommen." : result === "pushed" ? "Im Ordner gespeichert." : "Aktuell.");
    return result;
  } catch (e) {
    if (e.message === "WRONG_PASSWORD") await ddStatus("Das Passwort passt nicht zu den Dateien im Tagwerk-Ordner. Klicke hier.", false, "pw-wrong");
    else await ddStatus("Ordner-Fehler: " + e.message, false);
    return "same";
  }
  finally { ddBusy = false; }
}

/* Aus einem Klick heraus: Ordner wählen und verbinden. Gibt "new" oder "existing" zurück */
async function ddConnect(password) {
  if (!ddSupported()) throw new Error("Dein Browser erlaubt den Ordnerzugriff nicht. Nutze Export und Import.");
  if (!password) throw new Error("Bitte vergib ein Passwort. Es verschlüsselt die Dateien in deinem Ordner.");
  const dir = await ddPick("tagwerk");
  const raw = await ddReadText(dir, DD_SETTINGS);
  if (raw && raw.trim()) {
    try { await vaultUnpack(JSON.parse(raw), password); }
    catch (e) { throw new Error(e.message === "WRONG_PASSWORD" ? "Falsches Passwort für die vorhandenen Dateien in diesem Ordner." : e.message); }
  }
  await ddSet("dir", dir);
  await ddPw.set(password);
  await ddSyncNow(true);
  return raw ? "existing" : "new";
}
async function ddDisconnect() { await ddSet("dir", undefined); await ddPw.clear(); await vaultForgetKeys(); await store.remove("ddStatus"); }
async function ddInfo() {
  const dir = await ddGet("dir").catch(() => null);
  const { ddStatus: st } = await store.get("ddStatus");
  return { connected: !!dir, name: dir ? dir.name : "", status: st || null, supported: ddSupported() };
}

/* Für die Einführung: Ordner wählen, Einstellungen lesen (noch nichts speichern) */
async function ddPickAndRead() {
  if (!ddSupported()) throw new Error("Dein Browser erlaubt den Ordnerzugriff nicht. Nutze eine Einstellungsdatei.");
  const dir = await ddPick("tagwerk");
  const raw = await ddReadText(dir, DD_SETTINGS);
  if (!raw || !raw.trim()) throw new Error("In diesem Ordner liegt keine Tagwerk-Datei.");
  return { dir, file: JSON.parse(raw) };
}
async function ddAdopt(dir, password) {
  await ddSet("dir", dir); await ddPw.set(password);
  await ddSyncNow(true);
}
