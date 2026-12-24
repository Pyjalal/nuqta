const $ = (id) => document.getElementById(id);
let st = { prayer: null, streak: 0, needLocation: true };

// Nuqta: the letter nun and its dot, before a slowly turning eight-point star.
function nuqta() {
  let star = '';
  for (let i = 0; i < 16; i++) { const a = (Math.PI * i) / 8 - Math.PI / 2, r = i % 2 ? 42 : 58; star += (i ? 'L' : 'M') + (60 + r * Math.cos(a)).toFixed(1) + ' ' + (60 + r * Math.sin(a)).toFixed(1); }
  const spark = 'M60 0L63 5L60 10L57 5Z';
  $('m').innerHTML =
    '<path class="star" d="' + star + 'Z" fill="#FBF3DF" stroke="#C9A24B" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<g transform="translate(16.8 19) scale(.72)"><g id="body"><g id="bowl">' +
    '<path d="M99 29Q90 35 87 45C101 77 41 91 27 64Q21 53 28 38C8 57 17 96 52 98C88 101 112 73 99 42Z" fill="#1B5C97" stroke="#C9A24B" stroke-width="2"/>' +
    '<path d="M96 43C106 79 61 110 29 79" fill="none" stroke="#E8CC7A" stroke-width="2.6"/></g>' +
    '<g id="dot"><path d="M60 10L76 26L60 42L44 26Z" fill="#D9A62E" stroke="#8a6518" stroke-width="1.2"/><path d="M60 16L70 26H50Z" fill="#FFF3C0"/></g></g></g>' +
    '<g id="sparks" fill="#E8CC7A">' + Array.from({ length: 8 }, (_, i) => '<path d="' + spark + '" transform="rotate(' + (i * 45 + 22) + ' 60 60)"/>').join('') + '</g>';
}

function fmt(ms) {
  const m = Math.max(0, Math.round(ms / 60000));
  return Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm';
}
function render() {
  if (st.prayer && st.prayer.at) {
    $('n').textContent = st.prayer.name;
    $('c').textContent = 'in ' + fmt(st.prayer.at - Date.now()) + '  |  streak ' + (st.streak || 0);
  } else {
    $('n').textContent = st.needLocation ? 'Set location in Nuqta' : 'Nuqta';
    $('c').textContent = 'streak ' + (st.streak || 0);
  }
}
const mode = (m) => { document.body.className = m; };
function teach() {
  const v = $('q').value;
  window.nuqtaCompanion.teach(v);
  $('q').value = '';
  $('q').blur();
  mode('teaching');
  setTimeout(() => mode('idle'), 2400);
}
$('b').addEventListener('click', teach);
$('q').addEventListener('keydown', (e) => { if (e.key === 'Enter') teach(); });
$('q').addEventListener('focus', () => mode('listening'));
$('q').addEventListener('blur', () => { if (document.body.className === 'listening') mode('idle'); });
$('m').addEventListener('dblclick', () => window.nuqtaCompanion.open());
let party;
window.nuqtaCompanion.onCelebrate(() => { clearTimeout(party); mode('idle'); void document.body.offsetWidth; mode('celebrate'); party = setTimeout(() => mode('idle'), 4200); });
window.nuqtaCompanion.onState((s) => { st = s; render(); });
setInterval(render, 15000);
nuqta();
window.nuqtaCompanion.ready();
render();
