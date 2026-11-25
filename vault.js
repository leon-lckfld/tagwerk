/* Verschlüsselte Dateien: Einstellungs-Export/-Import und die Dateien im Tagwerk-Ordner.
   AES-256-GCM, der Schlüssel wird per PBKDF2 (SHA-256, 600 000 Runden) aus dem Passwort abgeleitet.

   Performance: Die Ableitung ist absichtlich teuer. Damit sie nicht bei jedem neuen Tab mehrfach läuft,
   - wird ein abgeleiteter Schlüssel pro Browsersitzung gemerkt (im Speicher der Seite und in chrome.storage.session,
     das nur im Arbeitsspeicher liegt, genau wie das Ordner-Passwort selbst),
   - darf beim Neuschreiben einer Datei das Salt der gelesenen Datei weiterverwendet werden (reuseSalt).
     Jede Verschlüsselung bekommt trotzdem einen neuen, zufälligen IV. */

const VAULT_FORMAT = "tagwerk-settings";
const VAULT_FILE_VERSION = 1;
const VAULT_ITERATIONS = 600000;
const SEAL_FORMAT = "tagwerk-data";
const VAULT_KEY_CACHE_MAX = 8;

function vaultB64(buf) {
  const u8 = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}
function vaultUnB64(str) { return Uint8Array.from(atob(str), (c) => c.charCodeAt(0)); }

function vaultAppVersion() {
  try { return chrome.runtime.getManifest().version; } catch (e) { return "unbekannt"; }
}

/* ---------- Schlüssel mit Sitzungs-Zwischenspeicher ---------- */
const vaultMemKeys = new Map();
const vaultSession = () => (typeof chrome !== "undefined" && chrome.storage && chrome.storage.session) || null;

/* Kennung für (Passwort, Salt, Runden), damit ein falsches Passwort nie einen gemerkten Schlüssel trifft */
async function vaultKeyId(password, saltB64, iterations) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${iterations}|${saltB64}|${password}`));
  return vaultB64(d);
}
async function vaultKey(password, saltB64, iterations) {
  const id = await vaultKeyId(password, saltB64, iterations);
  if (vaultMemKeys.has(id)) return vaultMemKeys.get(id);
  const ses = vaultSession();
  let raw = null, cache = {};
  if (ses) { try { cache = (await ses.get("vaultKeys")).vaultKeys || {}; if (cache[id]) raw = vaultUnB64(cache[id]); } catch (e) { cache = {}; } }
  if (!raw) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
    raw = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: vaultUnB64(saltB64), iterations, hash: "SHA-256" }, base, 256));
    if (ses) {
      const keep = Object.entries(cache).slice(-(VAULT_KEY_CACHE_MAX - 1));
      try { await ses.set({ vaultKeys: Object.fromEntries([...keep, [id, vaultB64(raw)]]) }); } catch (e) { /* ohne Zwischenspeicher weiter */ }
    }
  }
  const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
  vaultMemKeys.set(id, key);
  return key;
}
/* Beim Trennen des Ordners oder Passwortwechsel aufrufen */
async function vaultForgetKeys() {
  vaultMemKeys.clear();
  const ses = vaultSession();
  if (ses) { try { await ses.remove("vaultKeys"); } catch (e) { /* egal */ } }
}

/* ---------- Ver- und Entschlüsseln (ein Weg für alle Dateiarten) ---------- */
async function vaultEncrypt(obj, password, reuseSalt) {
  const saltB64 = typeof reuseSalt === "string" && reuseSalt ? reuseSalt : vaultB64(crypto.getRandomValues(new Uint8Array(16)));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await vaultKey(password, saltB64, VAULT_ITERATIONS);
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
  return {
    kdf: { name: "PBKDF2", hash: "SHA-256", iterations: VAULT_ITERATIONS, salt: saltB64 },
    cipher: { name: "AES-GCM", iv: vaultB64(iv) },
    data: vaultB64(ct),
  };
}
/* Wirft Error("WRONG_PASSWORD"), wenn das Passwort nicht passt oder die Datei beschädigt ist */
async function vaultDecrypt(file, password) {
  try {
    const iterations = Number(file.kdf && file.kdf.iterations);
    if (!(iterations >= 1000 && iterations <= 5000000)) throw new Error("kdf");
    const key = await vaultKey(password, file.kdf.salt, iterations);
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: vaultUnB64(file.cipher.iv) }, key, vaultUnB64(file.data));
    return JSON.parse(new TextDecoder().decode(pt));
  } catch (e) { throw new Error("WRONG_PASSWORD"); }
}
/* Salt einer gelesenen Datei, um es beim Neuschreiben weiterzuverwenden */
const vaultSaltOf = (file) => (file && file.kdf && typeof file.kdf.salt === "string" ? file.kdf.salt : "");

/* ---------- Einstellungsdateien ---------- */
async function vaultPack(settings, password, reuseSalt) {
  const head = {
    format: VAULT_FORMAT, fileVersion: VAULT_FILE_VERSION,
    appVersion: vaultAppVersion(), exportedAt: new Date().toISOString(),
    updatedAt: (settings.meta && settings.meta.updatedAt) || 0,
  };
  if (!password) return { ...head, encrypted: false, settings };
  return { ...head, encrypted: true, ...(await vaultEncrypt(settings, password, reuseSalt)) };
}

function vaultInfo(file) {
  const ok = !!file && typeof file === "object" && file.format === VAULT_FORMAT;
  return { valid: ok, encrypted: ok && !!file.encrypted, fileVersion: ok ? file.fileVersion : null };
}

/* Liefert { settings, newer } oder wirft Error("PASSWORD_REQUIRED" | "WRONG_PASSWORD" | Klartext-Fehler) */
async function vaultUnpack(file, password) {
  if (!vaultInfo(file).valid) throw new Error("Das ist keine Tagwerk-Einstellungsdatei.");
  if (file.fileVersion > VAULT_FILE_VERSION) {
    throw new Error("Die Datei stammt von einer neueren Tagwerk-Version. Bitte Tagwerk zuerst aktualisieren.");
  }
  let raw;
  if (file.encrypted) {
    if (!password) throw new Error("PASSWORD_REQUIRED");
    raw = await vaultDecrypt(file, password);
  } else {
    raw = file.settings;
  }
  const m = migrateSettings(raw);
  return { settings: sanitizeSettings(m.obj), newer: m.newer };
}

/* ---------- Allgemeine verschlüsselte Datei für beliebige Daten (zum Beispiel die Statistik) ---------- */
async function vaultSeal(obj, password, kind, updatedAt, reuseSalt) {
  const head = { format: SEAL_FORMAT, kind, fileVersion: 1, appVersion: vaultAppVersion(), updatedAt: updatedAt || 0 };
  return { ...head, ...(await vaultEncrypt(obj, password, reuseSalt)) };
}
async function vaultOpen(file, password, kind) {
  if (!file || file.format !== SEAL_FORMAT || file.kind !== kind) throw new Error("Unbekanntes Dateiformat.");
  return vaultDecrypt(file, password);
}

if (typeof module !== "undefined") module.exports = { vaultPack, vaultUnpack, vaultInfo, vaultSeal, vaultOpen, vaultSaltOf, vaultForgetKeys };
