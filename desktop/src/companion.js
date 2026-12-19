const $ = (id) => document.getElementById(id);
let st = { prayer: null, streak: 0, needLocation: true };
const NS = 'http://www.w3.org/2000/svg';

// Computed khatam rosette: two squares rotated 45 degrees form the 8-point star, a ring of 8 petals sits behind.
function rosette() {
  const pt = (r, a) => (r * Math.cos(a)).toFixed(2) + ' ' + (r * Math.sin(a)).toFixed(2);
  let star = '';
  for (let i = 0; i < 16; i++) star += (i ? 'L' : 'M') + pt(i % 2 ? 11 : 24, (Math.PI * i) / 8 - Math.PI / 2);
  let petals = '';
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * i) / 4;
    petals += 'M' + pt(10, a) + 'Q' + pt(22, a + 0.42) + ' ' + pt(28, a) + 'Q' + pt(22, a - 0.42) + ' ' + pt(10, a) + 'Z';
  }
  const ring = (r) => 'M' + r + ' 0A' + r + ' ' + r + ' 0 1 1 ' + -r + ' 0A' + r + ' ' + r + ' 0 1 1 ' + r + ' 0Z';
  $('m').innerHTML =
    '<g class="r"><path d="' + petals + '" fill="#12365B" stroke="#C9A24B" stroke-width=".8"/>' +
    '<path d="' + star + 'Z" fill="#1B4B7A" stroke="#E8CC7A" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<path d="' + ring(8) + '" fill="none" stroke="#C9A24B" stroke-width=".8"/></g>' +
    '<path id="core" d="M0 -4L4 0L0 4L-4 0Z" fill="#E8CC7A"/>';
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
window.nuqtaCompanion.onState((s) => { st = s; render(); });
setInterval(render, 15000);
rosette();
window.nuqtaCompanion.ready();
render();
