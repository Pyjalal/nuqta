import { asin, cos, moonAt, moonPhase, sin, siderealTime, sunAt, towards, look, moonLook, type Horizon, type Moon } from './astro';

/** Camera: a stereographic view of the sky, so shapes keep their form at the edges. */
export type View = { az: number; alt: number; fov: number };
export type V3 = [number, number, number];
/** Horizon vector: x east, y up, z north. */
export const vector = ({ alt, az }: Horizon): V3 => [cos(alt) * sin(az), sin(alt), cos(alt) * cos(az)];
export function camera(v: View, w: number, h: number, cx: number, cy: number) {
  const X: V3 = [cos(v.az), 0, -sin(v.az)], Z = vector(v), Y: V3 = [-sin(v.alt) * sin(v.az), cos(v.alt), -sin(v.alt) * cos(v.az)];
  const s = Math.min(w, h * .9) / 2 / Math.tan(v.fov * Math.PI / 720);
  return {
    X, Y, Z, s, cx, cy,
    project([x, y, z]: V3) {
      const d = 1 + Z[0] * x + Z[1] * y + Z[2] * z;
      if (d < .12) return null;
      return { x: cx + s * (X[0] * x + X[1] * y + X[2] * z) / d, y: cy - s * (Y[0] * x + Y[1] * y + Y[2] * z) / d };
    },
  };
}
export type Camera = ReturnType<typeof camera>;

let latest: Instant | null = null;
/** Everything about one instant at one place that the canvases share. The last one is kept, because they ask in turn. */
export const instant = (t: number, lat: number, lon: number) => latest?.t === t && latest.lat === lat && latest.lon === lon ? latest : latest = work(t, lat, lon);
function work(t: number, lat: number, lon: number) {
  const lst = siderealTime(t, lon), sunEq = sunAt(t), sun = look(sunEq, t, lat, lon), moonEq = moonAt(t), moon = moonLook(moonEq, t, lat, lon), phase = moonPhase(t, moonEq);
  // Equator of date to horizon, as rows of a matrix acting on (cos δ cos α, cos δ sin α, sin δ).
  const m = [-sin(lst), cos(lst), 0, cos(lat) * cos(lst), cos(lat) * sin(lst), sin(lat), -sin(lat) * cos(lst), -sin(lat) * sin(lst), cos(lat)];
  const turn = (x: number, y: number, z: number): V3 => [m[0] * x + m[1] * y, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  const equatorial = (ra: number, dec: number) => turn(cos(dec) * cos(ra), cos(dec) * sin(ra), sin(dec));
  // Lunar north lies within 1.6° of the ecliptic pole.
  const p = equatorial(270, 66.561), north = towards(moon, { alt: asin(p[1]), az: Math.atan2(p[0], p[2]) * 180 / Math.PI });
  return { t, lat, lon, lst, sunEq, sun, moonEq, moon, phase, north, limb: towards(moon, sun), turn, equatorial, night: Math.max(0, Math.min(1, (-sun.alt - 1) / 11)) };
}
export type Instant = ReturnType<typeof work>;

// The lunar seas as overlapping pools: longitude, latitude, radius in degrees, darkness 1-9. Places follow the IAU
// Gazetteer. The pools run together in the shader, as the real lava did, so no sea stands alone but Crisium.
const SEAS = [-58,18,13,7, -50,4,13,7, -61,33,9,6, -44,-4,9,6, -53,45,6,5, -66,7,8,7, -40,20,9,6, -17,33,17,6, -29,40,10,6, -7,41,8,5, -36,29,8,6, // Procellarum, Roris, Imbrium
  -38,58,4,3, -24,60,4,3, -9,59,4,3, 5,57,4,3, 19,56,4,3, 31,54,3,3, // Frigoris
  -31,6,9,6, -18,3,7,5, -9,10,5,4, -1,3,4,3, 3,12,4,3, -23,-10,8,6, -32,-15,6,6, -39,-24,7,7, -17,-20,10,6, -10,-15,6,5, -25,-24,6,5, // Insularum, Vaporum, Cognitum, Humorum, Nubium
  17,28,10,6, 26,27,6,6, 25,18,6,7, 31,9,12,8, 21,6,7,8, 40,14,6,7, 40,1,7,7, 50,-5,9,6, 53,-14,5,6, 29,-6,5,6, 35,-15,6,6, // Serenitatis, Tranquillitatis, Fecunditatis, Nectaris
  56,17,5,7, 61,17,5.5,7]; // Crisium
const COUNT = SEAS.length / 4;
const seas = new Float32Array(SEAS).map((_, i) => { const k = i & ~3, l = SEAS[k], b = SEAS[k + 1]; return [cos(b) * sin(l), sin(b), cos(b) * cos(l), SEAS[k + 3] + SEAS[k + 2] / 57.3][i & 3]; });

const SHADER = `#version 300 es
precision highp float;
uniform vec2 R,O,P;uniform vec3 X,Y,Z,S,M,G,C,L;uniform mat3 F;uniform float s,q,D,N,r,lit;uniform vec4 A[${COUNT}];out vec4 o;
float H(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
float V(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(H(i),H(i+vec3(1,0,0)),f.x),mix(H(i+vec3(0,1,0)),H(i+vec3(1,1,0)),f.x),f.y),mix(mix(H(i+vec3(0,0,1)),H(i+vec3(1,0,1)),f.x),mix(H(i+vec3(0,1,1)),H(i+vec3(1,1,1)),f.x),f.y),f.z);}
float B(vec3 p){return V(p)*.5+V(p*2.1+3.)*.27+V(p*4.3+7.)*.15+V(p*9.+1.)*.08;}
vec3 sky(vec3 d){
float h=max(d.y,0.),e=S.y,day=smoothstep(-.12,.2,e),dusk=exp(-pow((e+.05)/.13,2.)),w=dot(normalize(d.xz+1e-5),normalize(S.xz+1e-5))*.5+.5,c=max(dot(d,S),0.);
vec3 k=mix(vec3(.035,.085,.17),vec3(.008,.024,.07),smoothstep(0.,.75,h));
k=mix(k,mix(vec3(.36,.55,.68),vec3(.05,.17,.38),pow(h,.55)),day);
k+=dusk*(vec3(1.05,.42,.12)*exp(-h*8.)*pow(w,4.)+vec3(.62,.2,.3)*exp(-abs(h-.13)*7.)*pow(w,2.)*.45+vec3(.05,.22,.28)*exp(-abs(h-.32)*6.)*w*.5+vec3(.3,.13,.26)*exp(-abs(h-.16)*13.)*pow(1.-w,2.)*.5);
if(e>-.06)k+=vec3(1.,.82,.5)*(pow(c,900.)*2.+pow(c,60.)*.35+pow(c,7.)*.16)*smoothstep(-.06,.03,e);
k+=vec3(.42,.52,.66)*lit*N*(pow(max(dot(d,M),0.),60.)*.3+pow(max(dot(d,M),0.),6.)*.05)*smoothstep(-.05,.05,M.y);
float b=dot(d,G);
if(N>.45&&abs(b)<.55){vec3 g=vec3(dot(d,C),dot(d,cross(G,C)),b);float a=pow(g.x*.5+.5,1.6),n=B(g*5.);
float m=exp(-b*b/(.008+.03*a))*(.3+1.1*a)*(.35+1.3*n),t=exp(-pow((b-.01+.13*(V(g*3.+5.)-.5))/(.018+.05*B(g*7.+2.)),2.))*smoothstep(.2,.56,B(g*14.+11.))*smoothstep(-.4,.6,g.x);
k+=mix(vec3(.13,.17,.25),vec3(.27,.22,.17),a)*m*(1.-.8*t)*smoothstep(.45,1.,N)*(1.-.45*lit*step(0.,M.y))*smoothstep(0.,.3,h);}
return k;}
// A young crater: a bright pit and streaks thrown outward, uneven with bearing.
float ray(vec3 g,vec3 c,float z,float R){vec3 v=g-c;float x=length(v),k=V(normalize(v+1e-5)*5.+c*9.+x*2.),j=V(normalize(v+1e-5)*15.+c*5.+x*5.);
return exp(-x*x/(z*z*2.))*.9+exp(-x/z*.45)*.5+smoothstep(.42,.86,k*.7+j*.42)*min(1.,R*2.2)*exp(-x/R*2.6)*smoothstep(z,z*3.,x)*.75;}
void main(){
vec2 u=gl_FragCoord.xy*q;u.y=R.y-u.y;vec2 p=(u-O)/s;p.y=-p.y;float Q=dot(p,p);vec3 d=(X*p.x*2.+Y*p.y*2.+Z*(1.-Q))/(1.+Q),k;
if(d.y>0.)k=sky(d);else{
vec2 v=d.xz/max(-d.y,.004)*1.15,c=abs(fract(v)-.5),f=fwidth(v);float z=length(v),a=min(max(c.x,c.y),(c.x+c.y)*.7071),w=.012+max(f.x,f.y)*.9,fade=1./(1.+z*z*.018)*smoothstep(.55,.02,max(f.x,f.y));
vec3 m=sky(normalize(vec3(d.x,.12,d.z)));float day=smoothstep(-.12,.3,S.y),j=.5+.5*day;
k=mix(vec3(.012,.03,.055),vec3(.09,.16,.2),day)+m*.16;
k+=(step(a,.3535)*vec3(.0,.02,.03)+step(a,.2)*vec3(.0,.028,.03))*fade*(1.+2.*day);
k+=vec3(.62,.46,.2)*(smoothstep(w,w*.35,abs(a-.3535))*.55+smoothstep(w,w*.35,abs(a-.2))*.3)*fade*j;
k+=m*.35*exp(-abs(d.y)*22.);k*=1.-.45*smoothstep(.2,1.,-d.y);}
k+=vec3(.9,.7,.36)*exp(-abs(d.y)*s*1.1)*.5;
k*=D;
vec2 e=(u-P)/max(r,1.);e.y=-e.y;float E=dot(e,e);
if(r>0.){k+=vec3(.55,.6,.68)*lit*exp(-max(sqrt(E)-1.,0.)*2.6)*.24*step(1.,E);
if(E<1.02){vec3 n=vec3(e,sqrt(max(1.-E,0.))),g=F*n;float t=B(g*3.3+2.)-.5,h=B(g*17.+5.)-.5,m=0.,T=0.;
vec3 c=g+.17*(vec3(B(g*4.+1.),B(g*4.+21.),B(g*4.+41.))-.5)+.1*(vec3(B(g*13.+1.),B(g*13.+21.),B(g*13.+41.))-.5);
for(int i=0;i<${COUNT};i++){float w=exp((fract(A[i].w)-length(c-A[i].xyz))*17.);m+=w;T+=w*floor(A[i].w);}
float K=smoothstep(-.022,.03,log(m)/17.+t*.04+h*.05),a=mix(1.+t*.16+h*.42,1.-T/m*.08+t*.42+h*.13,K);
a+=ray(g,vec3(-.1396,-.6845,.7155),.022,1.)*.5+ray(g,vec3(-.3388,.1668,.9259),.02,.36)*.42+ray(g,vec3(-.6097,.1409,.78),.03,.24)*.2+ray(g,vec3(-.6756,.4014,.6184),.03,.18)*.16;
float l=dot(n,L);l+=((B(g*21.)-B(g*21.+(F*L)*.4))*.34+h*.03)*smoothstep(.5,.02,abs(l))*smoothstep(.0,.3,n.z);
vec3 y=vec3(.93,.89,.8)*a*pow(max(l,0.),mix(.34,.6,smoothstep(20.,90.,r)))*mix(2.6,1.05,smoothstep(20.,90.,r))+vec3(.035,.05,.075)*a*(1.-lit*.8);
float j=smoothstep(1.02,.985,E);k=k*(1.-j*smoothstep(20.,80.,r))+y*j;}}
k=1.-exp(-k*1.55);o=vec4(k+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/170.,1.);}`;

export type Stage = { w: number; h: number; dpr: number; cam: Camera; dim: number; moon: { x: number; y: number; r: number; tilt: number } | null };
/** The painted light: atmosphere, Milky Way, terrace and Moon. Returns null without WebGL 2. */
export function heavens(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, text] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}'], [gl.FRAGMENT_SHADER, SHADER]] as const) {
    const shader = gl.createShader(type)!; gl.shaderSource(shader, text); gl.compileShader(shader); gl.attachShader(program, shader);
    if (import.meta.env?.DEV && !gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
  }
  gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = Object.fromEntries([...'ROPXYZSMGCLFsqDNr', 'lit', 'A'].map(n => [n, at(n)]));
  gl.uniform4fv(u.A, seas);
  let quality = 1.4;
  return {
    /** Draw more coarsely on a phone that cannot keep up. */
    ease() { quality = Math.max(.6, quality * .75); },
    draw({ w, h, dpr, cam, dim, moon }: Stage, now: Instant) {
      const q = Math.min(dpr, quality), pw = Math.round(w * q), ph = Math.round(h * q);
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      gl.viewport(0, 0, pw, ph);
      const { phase, moonEq } = now, i = Math.acos(2 * phase.lit - 1), a = now.limb - now.north;
      const { faceLon: l, faceLat: b } = moonEq, tilt = moon?.tilt ?? 0;
      // Screen to Moon: undo the tilt, then the libration. Columns of a mat3.
      const E = [cos(l), 0, -sin(l)], U = [-sin(b) * sin(l), cos(b), -sin(b) * cos(l)], T = [cos(b) * sin(l), sin(b), cos(b) * cos(l)];
      gl.uniformMatrix3fv(u.F, false, [...E.map((e, k) => e * cos(tilt) + U[k] * sin(tilt)), ...E.map((e, k) => -e * sin(tilt) + U[k] * cos(tilt)), ...T]);
      gl.uniform3f(u.L, Math.sin(i) * sin(a + tilt), Math.sin(i) * cos(a + tilt), Math.cos(i));
      gl.uniform2f(u.R, w, h); gl.uniform2f(u.O, cam.cx, cam.cy); gl.uniform2f(u.P, moon?.x ?? 0, moon?.y ?? 0);
      gl.uniform3fv(u.X, cam.X); gl.uniform3fv(u.Y, cam.Y); gl.uniform3fv(u.Z, cam.Z);
      gl.uniform3fv(u.S, vector(now.sun)); gl.uniform3fv(u.M, vector(now.moon));
      gl.uniform3fv(u.G, now.equatorial(192.859, 27.128)); gl.uniform3fv(u.C, now.equatorial(266.405, -28.936)); // IAU galactic pole and centre, J2000
      gl.uniform1f(u.s, cam.s); gl.uniform1f(u.q, 1 / q); gl.uniform1f(u.D, dim); gl.uniform1f(u.N, now.night); gl.uniform1f(u.r, moon?.r ?? 0); gl.uniform1f(u.lit, phase.lit);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    free() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
