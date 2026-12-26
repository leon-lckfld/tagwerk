/* Oberfläche zum Tagwerk-Datenordner: Abgleich beim Öffnen, nach jedem Speichern und beim Zurückkehren in den Tab */
const syncPushSoon = debounce(() => { ddSyncNow(false).then(renderSyncHint); }, 1500);
const SYNC_MIN_GAP = 60 * 1000; // beim Tab-Wechsel höchstens einmal pro Minute abgleichen
let syncLast = 0;

async function syncPull() {
  syncLast = Date.now();
  const r = await ddSyncNow(false);
  if (r === "pulled") await renderAll(false);
  await renderSyncHint();
}
async function renderSyncHint() {
  const hint = $("sync-hint");
  const i = await ddInfo();
  const bad = i.connected && i.status && !i.status.ok;
  hint.hidden = !bad;
  hint.textContent = bad ? i.status.msg : "";
}

/* Passwort abfragen, ohne es im Klartext anzuzeigen. Liefert das Passwort oder "" bei Abbruch */
function askFolderPassword(msg) {
  const d = $("ddpw"), input = $("ddpw-input");
  $("ddpw-msg").textContent = msg || "";
  input.value = "";
  d.returnValue = "";
  d.showModal();
  input.focus();
  return new Promise((resolve) => {
    d.addEventListener("close", () => { const pw = d.returnValue === "ok" ? input.value : ""; input.value = ""; resolve(pw); }, { once: true });
  });
}
$("ddpw-cancel").addEventListener("click", () => $("ddpw").close(""));

$("sync-hint").addEventListener("click", async () => {
  const { status } = await ddInfo();
  const code = status && status.code;
  // Passwort fragen, wenn keins da ist oder das gespeicherte nicht passt. Beim Ordnerzugriff reicht der Klick selbst.
  if (code === "pw-missing" || code === "pw-wrong") {
    const pw = await askFolderPassword(code === "pw-wrong" ? "Das gespeicherte Passwort passt nicht zu den Dateien." : "");
    if (!pw) return;
    await ddPw.set(pw);
  }
  syncLast = Date.now();
  const r = await ddSyncNow(true);
  if (r === "pulled") await renderAll(false);
  renderSyncHint();
});
onVisible(() => { if (Date.now() - syncLast > SYNC_MIN_GAP) syncPull(); });
