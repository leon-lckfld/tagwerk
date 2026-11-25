/* Unsichtbare Hilfsseite, die Signaltöne abspielt, auch wenn kein Tab offen ist. */
chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === "offscreen-play") playSound(msg.name, msg.volume);
});
