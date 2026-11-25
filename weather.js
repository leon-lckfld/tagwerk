/* Wetter über Open-Meteo (ohne API-Key) für bis zu drei Orte */
const WMO = {
  0: ["☀️", "Klar"], 1: ["🌤️", "Überwiegend klar"], 2: ["⛅", "Wolkig"], 3: ["☁️", "Bedeckt"],
  45: ["🌫️", "Nebel"], 48: ["🌫️", "Reifnebel"],
  51: ["🌦️", "Leichter Nieselregen"], 53: ["🌦️", "Nieselregen"], 55: ["🌧️", "Starker Nieselregen"],
  56: ["🌧️", "Gefrierender Nieselregen"], 57: ["🌧️", "Gefrierender Nieselregen"],
  61: ["🌧️", "Leichter Regen"], 63: ["🌧️", "Regen"], 65: ["🌧️", "Starkregen"],
  66: ["🌧️", "Gefrierender Regen"], 67: ["🌧️", "Gefrierender Regen"],
  71: ["🌨️", "Leichter Schnee"], 73: ["🌨️", "Schnee"], 75: ["❄️", "Starker Schnee"], 77: ["🌨️", "Schneegriesel"],
  80: ["🌦️", "Schauer"], 81: ["🌧️", "Starke Schauer"], 82: ["⛈️", "Heftige Schauer"],
  85: ["🌨️", "Schneeschauer"], 86: ["🌨️", "Starke Schneeschauer"],
  95: ["⛈️", "Gewitter"], 96: ["⛈️", "Gewitter mit Hagel"], 99: ["⛈️", "Gewitter mit Hagel"],
};
const wmo = (c) => WMO[c] || ["❔", ""];
const WEATHER_TTL = 15 * 60 * 1000;

async function geocode(query) {
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=de&format=json`);
  if (!res.ok) throw new Error("Geocoding " + res.status);
  const r = ((await res.json()).results || [])[0];
  return r ? { query, name: r.name, lat: r.latitude, lon: r.longitude } : null;
}

async function fetchWeather(p) {
  const key = `v2:${p.lat},${p.lon}`;
  const { weatherCache = {} } = await store.get("weatherCache");
  const hit = weatherCache[key];
  if (hit && Date.now() - hit.ts < WEATHER_TTL) return hit.data;
  const url = "https://api.open-meteo.com/v1/forecast" + `?latitude=${p.lat}&longitude=${p.lon}`
    + "&current=temperature_2m,apparent_temperature,weather_code"
    + "&hourly=temperature_2m,weather_code,precipitation_probability&daily=sunrise,sunset&forecast_days=2&timezone=auto";
  const res = await fetch(url);
  if (!res.ok) throw new Error("Wetter " + res.status);
  const j = await res.json();
  const i0 = Math.max(0, j.hourly.time.indexOf(j.current.time.slice(0, 13) + ":00"));
  const slots = [3, 6, 9].map((d) => i0 + d).filter((i) => i < j.hourly.time.length).map((i) => ({
    time: j.hourly.time[i].slice(11, 16), temp: Math.round(j.hourly.temperature_2m[i]),
    code: j.hourly.weather_code[i], rain: j.hourly.precipitation_probability[i],
  }));
  const sun = j.daily && j.daily.sunrise ? { rise: j.daily.sunrise[0].slice(11, 16), set: j.daily.sunset[0].slice(11, 16) } : null;
  const data = { sun, temp: Math.round(j.current.temperature_2m), feels: Math.round(j.current.apparent_temperature), code: j.current.weather_code, slots };
  weatherCache[key] = { ts: Date.now(), data };
  await store.set({ weatherCache });
  return data;
}

onRender(async (s) => {
  const box = $("weather-cards");
  box.innerHTML = "";
  const places = s.weather.places;
  $("weather").hidden = !places.length;
  if (!s.modules.weather || !places.length) return;
  await Promise.all(places.map(async (p) => {
    const card = el("div", "wcard");
    card.append(el("div", "wname", p.name), el("div", "wdesc", "Lade …"));
    box.append(card);
    try {
      const w = await fetchWeather(p);
      const [icon, desc] = wmo(w.code);
      card.innerHTML = "";
      const now = el("div", "wnow");
      now.append(el("span", "wicon", icon), el("span", "wtemp", `${w.temp}°`));
      card.append(el("div", "wname", p.name), now, el("div", "wdesc", `${desc}, gefühlt ${w.feels}°`));
      const next = el("div", "wnext");
      for (const sl of w.slots) {
        const slot = el("div", "wslot");
        slot.append(el("div", "wt", sl.time), el("div", "wi", wmo(sl.code)[0]), el("div", "wd", `${sl.temp}°`), el("div", "wr", sl.rain >= 20 ? `${sl.rain}%` : ""));
        next.append(slot);
      }
      card.append(next);
      if (s.weather.sun && w.sun) card.append(el("div", "wsun", `🌅 ${w.sun.rise}   🌇 ${w.sun.set}`));
    } catch (e) { card.lastChild.textContent = "Nicht erreichbar"; }
  }));
});
