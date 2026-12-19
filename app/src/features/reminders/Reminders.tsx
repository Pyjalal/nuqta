import { useEffect, useState } from 'preact/hooks';
import { hash } from '../../core';
import { Mascot } from '../../art';
import { useStore, set } from '../../store';
import { Button, Card, Chip, Icon, Screen, cx, toast } from '../../ui';
import { PRAYERS, QUIET_MINUTES, deliver, loadSettings, permission, planDay, requestPermission, type PrayerKey, type RemindersSettings } from './scheduler';
import './reminders.css';

const DELAYS = [10, 15, 20, 30, 45, 60];
const kindLabel = { prayer: 'Prayer time', learn: 'Learning', streak: 'Streak' } as const;

function Toggle({ on, label, hint, onChange }: { on: boolean; label: string; hint: string; onChange: (v: boolean) => void }) {
  return <button class={cx('rm-toggle', on && 'on')} role="switch" aria-checked={on} onClick={() => onChange(!on)}>
    <span class="rm-toggle-text"><strong>{label}</strong><span>{hint}</span></span>
    <span class="rm-track" aria-hidden="true"><span class="rm-knob" /></span>
  </button>;
}

const fmt = (d: Date) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export default function Reminders() {
  useStore('reminders', null).value;
  const loc = useStore<{ lat: number; lon: number; name: string } | null>('location', null).value;
  useStore('prayer:method', null).value;
  const s = loadSettings();
  const [perm, setPerm] = useState(permission());
  useEffect(() => { setPerm(permission()); }, []);
  const update = (patch: Partial<RemindersSettings>) => set('reminders', { ...s, ...patch });
  const moments = planDay(new Date(), s);
  const now = Date.now();
  const anchorName = PRAYERS.find(p => p.key === s.anchor)!.label;
  const ask = async () => {
    const r = await requestPermission();
    setPerm(r);
    toast(r === 'granted' ? 'Notifications are on. Thank you.' : r === 'unsupported' ? 'This device cannot show notifications. In-app messages will be used.' : 'No problem. Gentle in-app messages will be used instead.');
  };
  return <Screen title="Reminders" seed={hash(`reminders:${new Date().toDateString()}`)}>
    <div class="rm">
      <Card frame><div class="rm-hero">
        <Mascot mood="encourage" size={96} say="Prayer first. Learning follows, gently." />
      </div>
      <p class="rm-note">Reminders only appear while Nuqta is open. They are anchored after your prayers and never during the first {QUIET_MINUTES} minutes of a prayer time.</p></Card>

      <Card><div class="rm-stack">
        <h2 class="rm-h">Notifications</h2>
        {perm === 'granted' && <p class="rm-status"><Icon name="check" size={18} /> Device notifications are allowed.</p>}
        {perm === 'denied' && <p class="rm-note">Notifications are blocked in your browser settings. Reminders will appear inside Nuqta instead.</p>}
        {perm === 'unsupported' && <p class="rm-note">This device does not offer notifications. Reminders will appear inside Nuqta.</p>}
        {perm === 'default' && <><p class="rm-note">Allow notifications to be reminded outside the app window, or skip this and use in-app messages.</p><Button variant="gold" onClick={ask}>Allow notifications</Button></>}
      </div></Card>

      <Card><div class="rm-stack">
        <h2 class="rm-h">What to remind</h2>
        <Toggle on={s.learn} label="A few minutes of learning" hint={`${s.delay} minutes after ${anchorName}`} onChange={v => update({ learn: v })} />
        <Toggle on={s.streak} label="A gentle streak note after Asr" hint="Only if today has no lesson yet" onChange={v => update({ streak: v })} />
        <Toggle on={s.prayerNotice} label="Prayer time notice" hint="A quiet note when each prayer begins" onChange={v => update({ prayerNotice: v })} />
      </div></Card>

      <Card><div class="rm-stack">
        <h2 class="rm-h">Learning nudge</h2>
        <div class="rm-label" id="rm-anchor">After which prayer</div>
        <div class="rm-chips" role="group" aria-labelledby="rm-anchor">{PRAYERS.map(p => <Chip key={p.key} active={s.anchor === p.key} onClick={() => update({ anchor: p.key as PrayerKey })}>{p.label}</Chip>)}</div>
        <div class="rm-label" id="rm-delay">How long after</div>
        <div class="rm-chips" role="group" aria-labelledby="rm-delay">{DELAYS.map(d => <Chip key={d} active={s.delay === d} onClick={() => update({ delay: d })}>{d} min</Chip>)}</div>
        <p class="rm-note">If the chosen moment falls within {QUIET_MINUTES} minutes of any prayer time, it moves to just after.</p>
      </div></Card>

      <Card><div class="rm-stack">
        <h2 class="rm-h">Today</h2>
        {!loc && <p class="rm-note">Choose your location in Prayer or Settings so times can be calculated.</p>}
        {loc && moments.length === 0 && <p class="rm-note">Nothing is switched on. Turn on a reminder above to see it here.</p>}
        {loc && moments.length > 0 && <ul class="rm-list">{moments.map(m => {
          const past = m.at.getTime() <= now;
          return <li key={m.id} class={cx('rm-item', past && 'past')}>
            <span class="rm-time">{fmt(m.at)}</span>
            <span class="rm-what"><strong>{m.title}</strong><span>{kindLabel[m.kind]}{m.kind === 'streak' ? ', if not yet done' : ''}{past ? ', passed' : ''}</span></span>
          </li>;
        })}</ul>}
        {loc && <p class="rm-note">Times for {loc.name || 'your location'}.</p>}
        <Button variant="ghost" onClick={() => deliver('A few minutes of learning', 'This is a test. Reminders will look like this.', 'test')}>Send a test</Button>
      </div></Card>
    </div>
  </Screen>;
}
