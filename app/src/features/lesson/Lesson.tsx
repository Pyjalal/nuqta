import Player from './Player';

export default function Lesson() {
  const segments = window.location.hash.replace(/^#/, '').split('/').filter(Boolean);
  let packId = '', unitId: string | undefined;
  try { packId = decodeURIComponent(segments[1] || ''); unitId = segments[2] ? decodeURIComponent(segments[2]) : undefined; } catch { packId = ''; }
  return <Player packId={packId} unitId={unitId} />;
}
