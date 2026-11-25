/* Optionale Synchronisation zwischen Browser-Profilen über eine verschlüsselte Datei.
   Nutzt die File System Access API. Brave schaltet sie standardmäßig ab, dann bleibt nur Export und Import. */
const SYNC_DB = "tagwerk-sync";
const syncSupported = () => typeof window.showSaveFilePicker === "function" && typeof window.showOpenFilePicker === "function";

function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(SYNC_DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function idbGet(k) {
  const db = await idb();
  return new Promise((res, rej) => { const q = db.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
}
async function idbSet(k, v) {
  const db = await idb();
  return new Promise((res, rej) => { const t = db.transaction("kv", "readwrite"); if (v === undefined) t.objectStore("kv").delete(k); else t.objectStore("kv").put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); });
}

const syncPw = {
  get: async () => ((await chrome.storage.session.get("syncPw")).syncPw || ""),
  set: (pw) => chrome.storage.session.set({ syncPw: pw }),
  clear: () => chrome.storage.session.remove("syncPw"),
};
const setSyncStatus = (msg, ok = true) => store.set({ syncStatus: { msg, ok, ts: Date.now() } });

async function syncHandle() { try { return await idbGet("handle"); } catch (e) { return null; } }

async function syncAccess(h, ask) {
  const o = { mode: "readwrite" };
  if ((await h.queryPermission(o)) === "granted") return true;
  return ask ? (await h.requestPermission(o)) === "granted" : false;
}

async function readSyncFile(h, pw) {
  const txt = await (await h.getFile()).text();
  if (!txt.trim()) return null;
  const file = JSON.parse(txt);
  return { file, ...(await vaultUnpack(file, pw)) };
}

async function writeSyncFile(h, settings, pw) {
  const w = await h.createWritable();
  await w.write(JSON.stringify(await vaultPack(settings, pw), null, 1));
  await w.close();
}

let syncBusy = false;
/* Gleicht ab. Das jüngere Ergebnis gewinnt. Gibt "pulled", "pushed" oder "same" zurück */
async function syncNow(ask = false) {
  if (syncBusy) return "same";
  const h = await syncHandle();
  if (!h) return "same";
  syncBusy = true;
  try {
    if (!(await syncAccess(h, ask))) { await setSyncStatus("Zugriff auf die Sync-Datei muss erneuert werden.", false); return "same"; }
    const pw = await syncPw.get();
    if (!pw) { await setSyncStatus("Sync-Passwort wird nach dem Browserstart einmal benötigt.", false); return "same"; }
    const local = await loadSettings();
    let remote = null;
    try { remote = await readSyncFile(h, pw); }
    catch (e) { await setSyncStatus(e.message === "WRONG_PASSWORD" ? "Sync-Passwort stimmt nicht mit der Datei überein." : e.message, false); return "same"; }
    const rt = remote ? (remote.file.updatedAt || 0) : -1;
    const lt = local.meta.updatedAt || 0;
    if (remote && rt > lt) {
      await saveSettings(remote.settings, { touch: false });
      await setSyncStatus("Von Sync-Datei übernommen.");
      return "pulled";
    }
    if (!remote || lt > rt) {
      await writeSyncFile(h, local, pw);
      await setSyncStatus("In Sync-Datei gespeichert.");
      return "pushed";
    }
    await setSyncStatus("Aktuell.");
    return "same";
  } catch (e) {
    await setSyncStatus("Sync-Fehler: " + e.message, false);
    return "same";
  } finally { syncBusy = false; }
}

const syncPushSoon = debounce(() => { syncNow(false); }, 1500);

/* Aufrufe aus den Einstellungen, immer direkt aus einem Klick */
async function syncConnect(mode, password) {
  if (!syncSupported()) throw new Error("Dein Browser erlaubt den Dateizugriff nicht. Nutze Export und Import.");
  if (!password) throw new Error("Für die Sync-Datei ist ein Passwort Pflicht.");
  let h;
  if (mode === "new") {
    h = await showSaveFilePicker({ suggestedName: "tagwerk-sync.json", types: [{ description: "Tagwerk Sync", accept: { "application/json": [".json"] } }] });
  } else {
    [h] = await showOpenFilePicker({ types: [{ description: "Tagwerk Sync", accept: { "application/json": [".json"] } }] });
  }
  if (!(await syncAccess(h, true))) throw new Error("Zugriff auf die Datei wurde nicht erlaubt.");
  if (mode === "existing") {
    const r = await readSyncFile(h, password).catch((e) => { throw new Error(e.message === "WRONG_PASSWORD" ? "Falsches Passwort für diese Sync-Datei." : e.message === "PASSWORD_REQUIRED" ? "Die Datei ist verschlüsselt." : e.message); });
    if (!r) throw new Error("Die Datei ist leer.");
  }
  await idbSet("handle", h);
  await syncPw.set(password);
  const res = await syncNow(true);
  return res;
}

async function syncDisconnect() { await idbSet("handle", undefined); await syncPw.clear(); await store.remove("syncStatus"); }

async function syncInfo() {
  const h = await syncHandle();
  const { syncStatus } = await store.get("syncStatus");
  return { connected: !!h, name: h ? h.name : "", status: syncStatus || null, supported: syncSupported() };
}

/* Beim Laden und beim Zurückkehren auf den Tab abgleichen. Bei Übernahme neu zeichnen. */
async function syncPull() {
  const r = await syncNow(false);
  if (r === "pulled") await renderAll();
  await renderSyncHint();
}
async function renderSyncHint() {
  const hint = $("sync-hint");
  const i = await syncInfo();
  const bad = i.connected && i.status && !i.status.ok;
  hint.hidden = !bad;
  hint.textContent = bad ? "Sync: " + i.status.msg : "";
  hint.title = "In den Einstellungen unter Daten und Sync beheben";
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") syncPull(); });
