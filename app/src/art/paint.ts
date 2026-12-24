import { palettes, patternGeometry } from './geometry';

type Look = { palette: typeof palettes[number]; line?: string; soft: number; star: number; band: number; core: number };

/** Interlaced strapwork: the ground, both fills, then each band with its core cut back to the ground colour. */
function strapwork(c: CanvasRenderingContext2D, seed: number, width: number, height: number, look: Look, unit = 1) {
  const { palette, line = palette.line, soft, star, band, core } = look;
  const [lines, secondary, stars] = patternGeometry(seed, width, height).paths.map(d => new Path2D(d));
  c.lineJoin = c.lineCap = 'round';
  c.fillStyle = palette.ground; c.fillRect(0, 0, width, height);
  c.globalAlpha = soft; c.fillStyle = palette.secondaryFill; c.fill(secondary);
  c.globalAlpha = star; c.fillStyle = palette.starFill; c.fill(stars);
  c.globalAlpha = 1;
  c.strokeStyle = line; c.lineWidth = band * unit; c.stroke(lines);
  c.strokeStyle = palette.ground; c.lineWidth = core * unit; c.stroke(lines);
}
const paletteFor = (seed: number) => palettes[(seed >>> 8) % palettes.length];

/** One Atlas crop. Mirrored on both axes, its edges meet on every repeat. */
export function paintTile(tile: HTMLCanvasElement, seed: number, mirror = false) {
  const c = tile.getContext('2d')!, look = { palette: paletteFor(seed), soft: .3, star: 1, band: 5, core: 2.8 };
  if (!mirror) { tile.width = 280; tile.height = 220; strapwork(c, seed, 280, 220, look); return tile; }
  const crop = paintTile(document.createElement('canvas'), seed);
  tile.width = 560; tile.height = 440;
  for (const x of [1, -1]) for (const y of [1, -1]) {
    c.setTransform(x, 0, 0, y, x < 0 ? 560 : 0, y < 0 ? 440 : 0);
    c.drawImage(crop, 0, 0);
  }
  return tile;
}

/** The art behind a screen's title: a centred strip that fades out towards its foot. */
export function paintHeader(canvas: HTMLCanvasElement, seed: number, gold: boolean) {
  const shown = canvas.clientWidth || 720, height = canvas.clientHeight || 150;
  const width = Math.min(720, shown), zoom = shown / width, density = Math.min(2, devicePixelRatio);
  canvas.width = shown * density; canvas.height = height * density;
  const c = canvas.getContext('2d')!;
  c.setTransform(density * zoom, 0, 0, density * zoom, 0, density * height * (1 - zoom) / 2);
  strapwork(c, seed, width, height, { palette: paletteFor(seed), line: gold ? '#C9A24B' : undefined, soft: .18, star: .75, band: 4, core: 2 }, 1 / zoom);
  const fade = c.createLinearGradient(0, 0, 0, height);
  fade.addColorStop(.62, '#000'); fade.addColorStop(1, '#0000');
  c.globalCompositeOperation = 'destination-in'; c.fillStyle = fade; c.fillRect(0, 0, width, height);
}

/** A single repeat of the daily tilework, with the corner rosettes shared by adjacent tiles. */
export function mosaic(key:number, dark:boolean) {
  const tile=document.createElement('canvas');
  tile.width=tile.height=384;
  const c=tile.getContext('2d')!;
  c.scale(2,2);
  const gold=dark?'#c0a676':'#bc7a16', ivory=dark?'#0c273b':'#fff4d9';
  const gems=dark?['#78899e','#6585a3','#667991']:['#057e85','#174674','#00725e'];
  function band(path:Path2D,color:string){
    c.strokeStyle=color;c.lineWidth=4;c.stroke(path);
    c.strokeStyle=ivory;c.lineWidth=1.6;c.stroke(path);
  }
  function rose(x:number,y:number,n:number,r:number,j:number){
    c.save();c.translate(x,y);c.rotate((key>>j&1)*Math.PI/n);
    const star=new Path2D();
    const a=Math.PI/n;
    const inner=.46+((key>>8)&15)/120;
    for(let i=0;i<n;i++){
      const t=i*a*2;
      star.lineTo(r*Math.cos(t),r*Math.sin(t));
      star.lineTo(r*inner*Math.cos(t+a),r*inner*Math.sin(t+a));
    }
    star.closePath();
    c.fillStyle=gems[(key+j)%3];c.fill(star);
    band(star,gold);
    for(let i=0;i<n;i++){
      c.rotate(2*a);
      c.fillStyle=i%2?ivory:gold;
      c.beginPath();c.moveTo(r*.14,0);c.lineTo(r*.35,r*.095);
      c.lineTo(r*.74,0);c.lineTo(r*.35,-r*.095);c.fill();
    }
    c.restore();
  }
  const lattice=new Path2D('M0 0L192 192M192 0L0 192M96 0L192 96L96 192L0 96Z');
  band(lattice,gems[key%3]);
  for(const x of [0,192])for(const y of [0,192])rose(x,y,8,54,1);
  for(const p of [0,192]){rose(96,p,8,33,2);rose(p,96,8,33,2);}
  rose(96,96,[8,10,12][(key>>>5)%3],56+(key>>>12&7),3);
  return tile;
}
