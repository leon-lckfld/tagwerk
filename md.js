/* Kleiner, sicherer Markdown-Renderer. Baut ausschließlich DOM-Elemente, nie HTML-Text. */
function mdInline(text, parent) {
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*|_[^_\s][^_]*_)|(\[[^\]]+\]\([^)\s]+\))|(\[\[[^\]]+\]\])|(~~[^~]+~~)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) parent.append(document.createTextNode(text.slice(last, m.index)));
    const t = m[0];
    if (m[1]) parent.append(Object.assign(document.createElement("code"), { textContent: t.slice(1, -1) }));
    else if (m[2]) { const e = document.createElement("strong"); mdInline(t.slice(2, -2), e); parent.append(e); }
    else if (m[3]) { const e = document.createElement("em"); mdInline(t.slice(1, -1), e); parent.append(e); }
    else if (m[4]) {
      const k = t.indexOf("](");
      const label = t.slice(1, k), url = typeof safeHttpUrl === "function" ? safeHttpUrl(t.slice(k + 2, -1)) : "";
      if (url) { const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = label; parent.append(a); }
      else parent.append(document.createTextNode(label));
    }
    else if (m[5]) parent.append(Object.assign(document.createElement("span"), { className: "md-wiki", textContent: t.slice(2, -2) }));
    else if (m[6]) { const e = document.createElement("del"); e.textContent = t.slice(2, -2); parent.append(e); }
    last = m.index + t.length;
  }
  if (last < text.length) parent.append(document.createTextNode(text.slice(last)));
}

function renderMarkdown(src, root) {
  root.textContent = "";
  const lines = src.replace(/\r/g, "").split("\n");
  let i = 0;
  const mk = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  while (i < lines.length) {
    const ln = lines[i];
    if (!ln.trim()) { i++; continue; }
    if (/^```/.test(ln)) {
      const buf = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      const pre = mk("pre"), c = mk("code"); c.textContent = buf.join("\n"); pre.append(c); root.append(pre); continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(ln);
    if (h) { const e = mk("h" + (h[1].length + 1)); mdInline(h[2], e); root.append(e); i++; continue; }
    if (/^---+\s*$/.test(ln)) { root.append(mk("hr")); i++; continue; }
    if (/^>\s?/.test(ln)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""));
      const q = mk("blockquote"); mdInline(buf.join(" "), q); root.append(q); continue;
    }
    if (/^\s*([-*+]|\d+\.)\s+/.test(ln)) {
      const ordered = /^\s*\d+\./.test(ln);
      const list = mk(ordered ? "ol" : "ul");
      while (i < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
        let body = lines[i].replace(/^\s*([-*+]|\d+\.)\s+/, "");
        const li = mk("li");
        const task = /^\[( |x|X)\]\s+/.exec(body);
        if (task) {
          const cb = document.createElement("input"); cb.type = "checkbox"; cb.disabled = true; cb.checked = task[1] !== " ";
          li.append(cb, document.createTextNode(" ")); body = body.slice(task[0].length); li.className = "md-task";
        }
        mdInline(body, li); list.append(li); i++;
      }
      root.append(list); continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|>|---+\s*$|\s*([-*+]|\d+\.)\s+)/.test(lines[i])) buf.push(lines[i++]);
    const p = mk("p");
    buf.forEach((t, k) => { if (k) p.append(mk("br")); mdInline(t, p); });
    root.append(p);
  }
  if (!root.childNodes.length) root.append(Object.assign(document.createElement("p"), { className: "muted", textContent: "Nichts zu zeigen." }));
}
if (typeof module !== "undefined") module.exports = { renderMarkdown };
