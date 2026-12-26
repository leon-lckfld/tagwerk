/* Start der Neuer-Tab-Seite */
(async function init() {
  await store.sealAll(); // meist schon im Hintergrundskript erledigt
  // Ohne Zustimmung lädt und zeigt Tagwerk nichts
  if (!(await hasConsent())) { location.replace("onboarding.html"); return; }
  await renderAll();
  syncPull();
  // In einem anderen Tab geändert: nur zeichnen, was sich unterscheidet
  onStorage(["settings"], () => renderAll(false));
})();
