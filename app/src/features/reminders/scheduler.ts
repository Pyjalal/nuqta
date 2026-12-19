import { prayerTimes } from '../../core';
import { engine } from '../../engine';
import { get, useStore } from '../../store';
import { toast } from '../../ui';

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type RemindersSettings = {
  prayerNotice: boolean;
  learn: boolean;
  streak: boolean;
  anchor: PrayerKey;
  delay: number;
};
export type Moment = { id: string; kind: 'prayer' | 'learn' | 'streak'; at: Date; title: string; body: string };

export const PRAYERS: { key: PrayerKey; label: string }[] = [
  { key: 'fajr', label: 'Fajr' }, { key: 'dhuhr', label: 'Dhuhr' }, { key: 'asr', label: 'Asr' },
  { key: 'maghrib', label: 'Maghrib' }, { key: 'isha', label: 'Isha' },
];
export const DEFAULTS: RemindersSettings = { prayerNotice: false, learn: true, streak: true, anchor: 'maghrib', delay: 15 };
/** Minutes after a prayer begins in which no learning nudge is ever scheduled. */
export const QUIET_MINUTES = 20;
const STREAK_AFTER_ASR = 30;
const MIN = 60000;

export function loadSettings(): RemindersSettings {
  const saved = get<Partial<RemindersSettings>>('reminders', {});
  const s = { ...DEFAULTS, ...saved };
  s.delay = Math.min(120, Math.max(1, Math.round(Number(s.delay) || DEFAULTS.delay)));
  if (!PRAYERS.some(p => p.key === s.anchor)) s.anchor = DEFAULTS.anchor;
  return s;
}

function label(key: PrayerKey) { return PRAYERS.find(p => p.key === key)!.label; }

/** Moves a nudge out of the quiet window that follows any prayer time. */
function clearOfPrayer(at: number, starts: number[]): number {
  let t = at, moved = true;
  while (moved) {
    moved = false;
    for (const s of starts) if (t >= s && t < s + QUIET_MINUTES * MIN) { t = s + QUIET_MINUTES * MIN; moved = true; }
  }
  return t;
}

/** Everything that would be scheduled for the calendar day of `day`, in time order. */
export function planDay(day: Date, settings: RemindersSettings = loadSettings()): Moment[] {
  const loc = get<{ lat: number; lon: number; name: string } | null>('location', null);
  if (!loc || typeof loc.lat !== 'number' || typeof loc.lon !== 'number') return [];
  const method = get<{ fajr: number; isha: number }>('prayer:method', { fajr: 18, isha: 18 });
  const t = prayerTimes(loc.lat, loc.lon, day, { fajr: method.fajr, isha: method.isha });
  const starts = PRAYERS.map(p => t[p.key].getTime());
  const out: Moment[] = [];
  const stamp = day.toDateString();
  if (settings.prayerNotice) {
    for (const p of PRAYERS) out.push({ id: `${stamp}:p:${p.key}`, kind: 'prayer', at: t[p.key], title: `${p.label} time`, body: `It is time for ${p.label}${loc.name ? ` in ${loc.name}` : ''}.` });
  }
  if (settings.learn) {
    const at = clearOfPrayer(t[settings.anchor].getTime() + settings.delay * MIN, starts);
    out.push({ id: `${stamp}:learn`, kind: 'learn', at: new Date(at), title: 'A few minutes of learning', body: `You have prayed ${label(settings.anchor)}. Whenever you are ready, a short lesson is waiting.` });
  }
  if (settings.streak) {
    const at = clearOfPrayer(t.asr.getTime() + STREAK_AFTER_ASR * MIN, starts);
    out.push({ id: `${stamp}:streak`, kind: 'streak', at: new Date(at), title: 'Your streak, gently', body: 'Today has no lesson yet. Even one short session keeps your garden growing.' });
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
}

export function notificationsSupported() { return typeof Notification !== 'undefined'; }
export function permission(): 'granted' | 'denied' | 'default' | 'unsupported' { return notificationsSupported() ? Notification.permission : 'unsupported'; }
export async function requestPermission() { if (!notificationsSupported()) return 'unsupported'; try { return await Notification.requestPermission(); } catch { return Notification.permission; } }

/** Shows a notification when permitted, otherwise an in-app toast. */
export function deliver(title: string, body: string, tag = 'nuqta') {
  if (permission() === 'granted') {
    try {
      if (navigator.serviceWorker?.controller) {
        navigator.serviceWorker.ready.then(r => r.showNotification(title, { body, tag, icon: 'icon.svg' })).catch(() => new Notification(title, { body, tag }));
      } else new Notification(title, { body, tag });
      return;
    } catch { /* fall through to the in-app message */ }
  }
  toast(`${title}. ${body}`);
}

function todayDone(): boolean {
  try { return engine.streak().todayDone; } catch { return false; }
}

let stop: (() => void) | null = null;

export function initReminders(): () => void {
  if (stop) return stop;
  let timers: number[] = [];
  let midnight = 0;
  const clear = () => { timers.forEach(clearTimeout); timers = []; clearTimeout(midnight); };
  const schedule = () => {
    clear();
    const now = new Date();
    for (const m of planDay(now)) {
      const wait = m.at.getTime() - now.getTime();
      if (wait <= 0) continue;
      timers.push(window.setTimeout(() => {
        if (m.kind === 'streak' && todayDone()) return;
        deliver(m.title, m.body, m.kind);
      }, wait));
    }
    const next = new Date(now); next.setHours(24, 0, 5, 0);
    midnight = window.setTimeout(schedule, next.getTime() - now.getTime());
  };
  const unsubs = [useStore('reminders', DEFAULTS).subscribe(schedule), useStore('location', null).subscribe(schedule), useStore('prayer:method', { fajr: 18, isha: 18 }).subscribe(schedule)];
  const onVisible = () => { if (document.visibilityState === 'visible') schedule(); };
  document.addEventListener('visibilitychange', onVisible);
  stop = () => { clear(); unsubs.forEach(u => u()); document.removeEventListener('visibilitychange', onVisible); stop = null; };
  return stop;
}
