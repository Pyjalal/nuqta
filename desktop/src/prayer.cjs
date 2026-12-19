// Compact solar prayer-time calculation (Karachi angles, Hanafi Asr factor 2). Used only as a fallback.
const R = Math.PI / 180;
function sun(jd) {
  const d = jd - 2451545.0, g = (357.529 + 0.98560028 * d) % 360;
  const q = (280.459 + 0.98564736 * d) % 360;
  const L = q + 1.915 * Math.sin(g * R) + 0.02 * Math.sin(2 * g * R);
  const e = 23.439 - 0.00000036 * d;
  const dec = Math.asin(Math.sin(e * R) * Math.sin(L * R)) / R;
  let ra = Math.atan2(Math.cos(e * R) * Math.sin(L * R), Math.cos(L * R)) / R / 15;
  ra = (ra + 24) % 24;
  const eqt = q / 15 - ra;
  return { dec, eqt: ((eqt + 12) % 24 + 24) % 24 - 12 };
}
function times(lat, lon, date, fajrA = 18, ishaA = 18, asrF = 2) {
  const jd = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12) / 86400000 + 2440587.5;
  const { dec, eqt } = sun(jd);
  const noon = 12 - lon / 15 - eqt; // UTC hours
  const ha = (alt) => Math.acos((Math.sin(alt * R) - Math.sin(lat * R) * Math.sin(dec * R)) / (Math.cos(lat * R) * Math.cos(dec * R))) / R / 15;
  const base = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const at = (h) => new Date(base + h * 3600000);
  const asrAlt = Math.atan(1 / (asrF + Math.tan(Math.abs(lat - dec) * R))) / R;
  return {
    Fajr: at(noon - ha(-fajrA)), Dhuhr: at(noon + 0.0167), Asr: at(noon + ha(asrAlt)),
    Maghrib: at(noon + ha(-0.833)), Isha: at(noon + ha(-ishaA)),
  };
}
function next(lat, lon, now = new Date()) {
  for (const off of [0, 1]) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + off);
    let t;
    try { t = times(lat, lon, d); } catch { continue; }
    for (const [name, at] of Object.entries(t)) {
      if (Number.isFinite(at.getTime()) && at > now) return { name, at: at.getTime() };
    }
  }
  return null;
}
module.exports = { times, next };
