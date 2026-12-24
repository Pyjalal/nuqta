/** A ten-petalled rosette, one petal for each word of a set. A petal turns gold when its word is learned. */
const at = (r: number, deg: number) => { const a = (deg - 90) * Math.PI / 180; return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`; };
const petal = `M${at(45, 0)}L${at(50, -14.5)}L${at(61, -12.5)}L${at(71, 0)}L${at(61, 12.5)}L${at(50, 14.5)}Z`;
const heart = Array.from({ length: 20 }, (_, k) => `${k ? 'L' : 'M'}${at(k % 2 ? 43.5 : 40, k * 18)}`).join('') + 'Z';

export function Rosette({ done, word }: { done: boolean[]; word?: string }) {
  return (
    <span class={`rosette${done.every(Boolean) ? ' full' : ''}`}>
      <svg viewBox="-73 -73 146 146" aria-hidden="true">
        {done.map((on, k) => <path key={k} class={on ? 'on' : ''} d={petal} transform={`rotate(${k * 36})`} />)}
        <path class="heart" d={heart} />
      </svg>
      {word && <b class="arabic" dir="rtl" lang="ar">{word}</b>}
    </span>
  );
}
