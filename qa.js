/* Todoist-Schnelleingabe mit natürlicher Sprache ("Zahnarzt morgen 10 Uhr p1 #Privat") */
onRender((s) => { $("qa-form").hidden = !s.tasks.quickAdd || !s.tasks.token; });

$("qa-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const inp = $("qa-input"), text = inp.value.trim(), msg = $("qa-msg");
  if (!text) return;
  msg.textContent = "";
  try {
    try {
      await tdFetch("/tasks/quick", S.tasks.token, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
    } catch (err) {
      if (!/Todoist (404|405)/.test(err.message)) throw err;
      await tdFetch("/tasks", S.tasks.token, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: text }) });
    }
    inp.value = "";
    msg.textContent = "Hinzugefügt.";
    setTimeout(() => { if (msg.textContent === "Hinzugefügt.") msg.textContent = ""; }, 2500);
    loadTasks(S);
  } catch (err) { msg.textContent = "Konnte nicht hinzufügen (" + err.message + ")."; }
});
