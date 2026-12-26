/* Lokaler Speicher, verschlüsselt. Alles, was Tagwerk im Browser ablegt, geht durch store.

   Jeder Wert liegt als { enc, iv, data } in chrome.storage.local (AES-256-GCM, jedes Mal ein neuer IV).
   Der Schlüssel entsteht beim ersten Start und liegt in IndexedDB. Er ist nicht exportierbar, die Browser-
   Schnittstellen geben ihn also nicht heraus. Gegen jemanden, der das ganze Browser-Profil kopiert, hilft das nicht. */
const SAFE_PLAIN = ["consent", "sealed"]; // ohne Nutzerdaten, muss auch ohne Schlüssel lesbar sein
const SAFE_LOCK = "tagwerk-store";

let safeKeyP = null;
function safeKey() {
  if (!safeKeyP) { safeKeyP = safeLoadKey(); safeKeyP.catch(() => { safeKeyP = null; }); } // nach einem Fehler neu versuchen
  return safeKeyP;
}
async function safeLoadKey() {
  const fresh = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  const db = await new Promise((res, rej) => {
    const r = indexedDB.open("tagwerk-key", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  // Lesen und Anlegen in einer Transaktion: Tab und Hintergrundskript bekommen immer denselben Schlüssel
  return new Promise((res, rej) => {
    const t = db.transaction("kv", "readwrite"), kv = t.objectStore("kv"), q = kv.get("main");
    let key = null;
    q.onsuccess = () => { key = q.result; if (!key) { key = fresh; kv.put(key, "main"); } };
    t.oncomplete = () => { db.close(); res(key); }; t.onerror = t.onabort = () => { db.close(); rej(t.error); };
  });
}

const safeIsSealed = (v) => !!v && typeof v === "object" && v.enc === 1 && typeof v.data === "string";
function safeB64(buf) {
  const u8 = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}
const safeUnB64 = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));

async function safeSeal(name, value) {
  if (value === undefined || SAFE_PLAIN.includes(name)) return value;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  // Der Name gehört zur Prüfung, ein Wert lässt sich also nicht unter einem anderen Namen unterschieben
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(name) }, await safeKey(), new TextEncoder().encode(JSON.stringify(value)));
  return { enc: 1, iv: safeB64(iv), data: safeB64(data) };
}
/* Unverschlüsselte Werte früherer Versionen kommen unverändert zurück. Unlesbares gilt als nicht vorhanden. */
async function safeOpen(name, value) {
  if (!safeIsSealed(value)) return value;
  const key = await safeKey();
  try {
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: safeUnB64(value.iv), additionalData: new TextEncoder().encode(name) }, key, safeUnB64(value.data))));
  } catch (e) { console.warn(`Gespeicherter Wert nicht lesbar: ${name}`); return undefined; }
}
async function safeMap(obj, fn) {
  const out = {};
  await Promise.all(Object.entries(obj).map(async ([k, v]) => { const x = await fn(k, v); if (x !== undefined) out[k] = x; }));
  return out;
}

const store = {
  get: async (keys) => safeMap(await chrome.storage.local.get(keys), safeOpen),
  /* Mehrere Werte werden in einem Vorgang geschrieben. Die gemeinsame Sperre hält nur sealAll fern. */
  set: async (obj) => { const sealed = await safeMap(obj, safeSeal); return navigator.locks.request(SAFE_LOCK, { mode: "shared" }, () => chrome.storage.local.set(sealed)); },
  remove: (keys) => chrome.storage.local.remove(keys),
  clear: () => chrome.storage.local.clear(),
  /* Einmalig nach dem Update: verschlüsselt, was frühere Versionen im Klartext abgelegt haben */
  sealAll: () => navigator.locks.request(SAFE_LOCK, async () => {
    if ((await chrome.storage.local.get("sealed")).sealed) return;
    const all = await chrome.storage.local.get(null);
    // Kalender werden neu geladen statt umgewandelt: verschlüsselt ist alles ein Drittel größer und der Platz begrenzt
    await chrome.storage.local.remove("icalCache"); delete all.icalCache;
    const plain = Object.fromEntries(Object.entries(all).filter(([k, v]) => !SAFE_PLAIN.includes(k) && !safeIsSealed(v)));
    await chrome.storage.local.set({ ...(await safeMap(plain, safeSeal)), sealed: 1 });
  }),
  /* fn bekommt die Änderungen entschlüsselt und in der richtigen Reihenfolge, nur für die Namen aus keys() */
  onChange(keys, fn) {
    let queue = Promise.resolve();
    chrome.storage.onChanged.addListener((ch, area) => {
      if (area !== "local") return;
      const names = Object.keys(ch).filter((k) => keys().includes(k));
      if (!names.length) return;
      queue = queue.then(async () => {
        const out = {};
        for (const k of names) out[k] = { oldValue: await safeOpen(k, ch[k].oldValue), newValue: await safeOpen(k, ch[k].newValue) };
        fn(out);
      }).catch((e) => console.error(e));
    });
  },
};

/* Zustimmung zum Umgang mit den Daten. Ändert sich daran etwas Wesentliches, die Nummer erhöhen, dann fragt Tagwerk neu. */
const CONSENT_VERSION = 1;
async function hasConsent() { const { consent } = await store.get("consent"); return !!consent && consent.v >= CONSENT_VERSION; }
const giveConsent = () => store.set({ consent: { v: CONSENT_VERSION, ts: Date.now() } });
