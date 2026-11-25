/* Start der Neuer-Tab-Seite */
(async function init() {
  await loadUi();
  await renderAll();
  syncPull();
  let lastSeen = S.meta.updatedAt;
  chrome.storage.onChanged.addListener(async (ch, area) => {
    if (area !== "local" || !ch.settings) return;
    const nv = ch.settings.newValue;
    if (!nv || (nv.meta && nv.meta.updatedAt === lastSeen)) return;
    lastSeen = nv.meta && nv.meta.updatedAt;
    if ($("settings").open) return;
    await renderAll();
  });
})();
