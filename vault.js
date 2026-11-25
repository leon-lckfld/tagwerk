/* Einstellungsdateien: Export und Import, optional mit Passwort verschlüsselt (AES-256-GCM,
   Schlüssel per PBKDF2 aus dem Passwort abgeleitet). Dasselbe Format nutzt die Sync-Datei. */

const VAULT_FORMAT = "tagwerk-settings";
const VAULT_FILE_VERSION = 1;
const VAULT_ITERATIONS = 600000;

function vaultB64(buf) {
  const u8 = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}
function vaultUnB64(str) { return Uint8Array.from(atob(str), (c) => c.charCodeAt(0)); }

async function vaultKey(password, salt, iterations) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
  );
}

function vaultAppVersion() {
  try { return chrome.runtime.getManifest().version; } catch (e) { return "unbekannt"; }
}

async function vaultPack(settings, password) {
  const head = {
    format: VAULT_FORMAT, fileVersion: VAULT_FILE_VERSION,
    appVersion: vaultAppVersion(), exportedAt: new Date().toISOString(),
    updatedAt: (settings.meta && settings.meta.updatedAt) || 0,
  };
  if (!password) return { ...head, encrypted: false, settings };
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await vaultKey(password, salt, VAULT_ITERATIONS);
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(settings)));
  return {
    ...head, encrypted: true,
    kdf: { name: "PBKDF2", hash: "SHA-256", iterations: VAULT_ITERATIONS, salt: vaultB64(salt) },
    cipher: { name: "AES-GCM", iv: vaultB64(iv) },
    data: vaultB64(ct),
  };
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
    try {
      const iterations = Number(file.kdf && file.kdf.iterations);
      if (!(iterations >= 1000 && iterations <= 5000000)) throw new Error("kdf");
      const key = await vaultKey(password, vaultUnB64(file.kdf.salt), iterations);
      const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: vaultUnB64(file.cipher.iv) }, key, vaultUnB64(file.data));
      raw = JSON.parse(new TextDecoder().decode(pt));
    } catch (e) {
      throw new Error("WRONG_PASSWORD");
    }
  } else {
    raw = file.settings;
  }
  const m = migrateSettings(raw);
  return { settings: sanitizeSettings(m.obj), newer: m.newer };
}

if (typeof module !== "undefined") module.exports = { vaultPack, vaultUnpack, vaultInfo };
