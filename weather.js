/* Wetter über Open-Meteo (ohne API-Key) für bis zu drei Orte */
const WMO = {
  0: "Klar", 1: "Überwiegend klar", 2: "Wolkig", 3: "Bedeckt",
  45: "Nebel", 48: "Reifnebel",
  51: "Leichter Nieselregen", 53: "Nieselregen", 55: "Starker Nieselregen",
  56: "Gefrierender Nieselregen", 57: "Gefrierender Nieselregen",
  61: "Leichter Regen", 63: "Regen", 65: "Starkregen",
  66: "Gefrierender Regen", 67: "Gefrierender Regen",
  71: "Leichter Schnee", 73: "Schnee", 75: "Starker Schnee", 77: "Schneegriesel",
  80: "Schauer", 81: "Starke Schauer", 82: "Heftige Schauer",
  85: "Schneeschauer", 86: "Starke Schneeschauer",
  95: "Gewitter", 96: "Gewitter mit Hagel", 99: "Gewitter mit Hagel",
};
const wmo = (c) => WMO[c] || "";
const WEATHER_TTL = 15 * 60 * 1000;
const WEATHER_STALE = 6 * 3600 * 1000; // älter wäre der Ausblick sinnlos
const wxPoller = poller(5 * 60 * 1000, () => { if (S) loadWeather(S); });
let wxCards = [];

async function geocode(query) {
  const res = await fetchT(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=de&format=json`);
  if (!res.ok) throw new Error("Geocoding " + res.status);
  const r = ((await res.json()).results || [])[0];
  return r ? { query, name: r.name, lat: r.latitude, lon: r.longitude } : null;
}

/* Liefert { data } oder bei einem Ausfall den letzten Stand als { data, ts } */
async function fetchWeather(p) {
  const key = `v3:${p.lat},${p.lon}`;
  const { weatherCache = {} } = await store.get("weatherCache");
  const hit = weatherCache[key];
  if (hit && Date.now() - hit.ts < WEATHER_TTL) return { data: hit.data };
  try { return { data: await downloadWeather(p, key) }; }
  catch (e) {
    if (hit && Date.now() - hit.ts < WEATHER_STALE) return { data: hit.data, ts: hit.ts };
    throw e;
  }
}
async function downloadWeather(p, key) {
  const url = "https://api.open-meteo.com/v1/forecast" + `?latitude=${p.lat}&longitude=${p.lon}`
    + "&current=temperature_2m,apparent_temperature,weather_code"
    + "&hourly=temperature_2m,weather_code,precipitation_probability&daily=sunrise,sunset&forecast_days=2&timezone=auto";
  const res = await fetchT(url);
  if (!res.ok) throw new Error("Wetter " + res.status);
  const j = await res.json();
  const i0 = Math.max(0, j.hourly.time.indexOf(j.current.time.slice(0, 13) + ":00"));
  const slots = [3, 6, 9].map((d) => i0 + d).filter((i) => i < j.hourly.time.length).map((i) => ({
    time: j.hourly.time[i].slice(11, 16), temp: Math.round(j.hourly.temperature_2m[i]),
    code: j.hourly.weather_code[i], rain: j.hourly.precipitation_probability[i],
  }));
  const sun = j.daily && j.daily.sunrise ? { rise: j.daily.sunrise[0].slice(11, 16), set: j.daily.sunset[0].slice(11, 16) } : null;
  const data = { sun, time: j.current.time.slice(11, 16), temp: Math.round(j.current.temperature_2m), feels: Math.round(j.current.apparent_temperature), code: j.current.weather_code, slots };
  await changeCache("weatherCache", (c) => {
    c[key] = { ts: Date.now(), data };
    for (const k of Object.keys(c)) if (Date.now() - c[k].ts > 24 * 3600 * 1000) delete c[k];
  });
  return data;
}

onRender(async (s) => {
  wxPoller.stop();
  const box = $("weather-cards");
  box.textContent = "";
  const places = s.weather.places;
  $("weather").hidden = !places.length;
  if (!places.length) return;
  wxCards = places.map((p) => {
    const card = el("div", "wcard");
    card.append(el("div", "wname", p.name));
    box.append(card);
    return card;
  });
  wxPoller.start();
  await loadWeather(s);
}, { net: true, on: ["weather"] });

/* Der erste Ort steht ganz rechts und zeigt auch den Ausblick, die weiteren nur das aktuelle Wetter */
async function loadWeather(s) {
  const cards = wxCards;
  await Promise.all(s.weather.places.map(async (p, i) => {
    const card = cards[i];
    if (!card) return;
    try {
      const { data: w, ts } = await fetchWeather(p);
      const dark = (t) => !!w.sun && (t < w.sun.rise || t >= w.sun.set);
      const now = el("div", "wnow");
      now.append(skyIcon(w.code, dark(w.time)), el("span", "big", `${w.temp}°`));
      const parts = [el("div", "wname", p.name), now, el("div", "sub", wmo(w.code))];
      parts[2].title = `Gefühlt ${w.feels}°`;
      if (i === 0) {
        const next = el("div", "wnext");
        for (const sl of w.slots) {
          const slot = el("div", "wslot");
          slot.append(el("span", "", sl.time), skyIcon(sl.code, dark(sl.time)), el("b", "", `${sl.temp}°`));
          if (sl.rain >= 20) slot.append(el("span", "wr", `${sl.rain} %`));
          next.append(slot);
        }
        parts.push(next);
      }
      if (s.weather.sun && w.sun) {
        const sun = el("div", "wsun");
        sun.append(ico("sunrise"), el("span", "", w.sun.rise), ico("sunset"), el("span", "", w.sun.set));
        parts.push(sun);
      }
      if (ts) parts.push(el("div", "sub wstate", `Nicht erreichbar, ${standText(ts)}`));
      card.replaceChildren(...parts);
    } catch (e) { card.replaceChildren(el("div", "wname", p.name), el("div", "sub wstate", "Nicht erreichbar")); }
  }));
}
