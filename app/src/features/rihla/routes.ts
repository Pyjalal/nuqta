/* The index of the chart: places, the five roads and their lines. Stories and questions load per road. */
import type { LatLon, Well } from './geo.ts';

export type Ask = { q: string; learn: string } & (
  | { k: 'pick'; a: [text: string, reply: string, right?: 1][] }
  | { k: 'order'; a: [text: string, when: string][] }
  | { k: 'date'; from: 'ah' | 'ce'; year: number; month?: number; tol: number }
  | { k: 'wind'; line: LatLon[] }
  | { k: 'moon'; know: [y: number, m: number, d: number]; find: [y: number, m: number, d: number]; name: string }
  | { k: 'snow'; open: number[] }
  | { k: 'star'; year: number }
  | { k: 'water'; wells: Well[]; carry: number }
  | { k: 'measure'; from: string; to: string; max: number }
  | { k: 'pin'; tol: number });
export type Story = { text: string; ask: Ask; src: string[] };
export type Stop = { id: string; at: string; when: string; from?: string; line?: Line; more?: [from: string, line: Line][] };
export type Route = { id: string; name: string; ar: string; when: string; about: string; stops: Stop[]; load: () => Promise<{ default: Record<string, Story> }> };
/** L by land, S by sea, T a thread of ideas; then latitude, longitude pairs passed on the way. */
export type Line = (string | number)[];

export const PLACES: Record<string, [lat: number, lon: number, name: string, ar: string]> = {
  tangier: [35.78, -5.81, 'Tangier', 'طنجة'], cairo: [30.05, 31.24, 'Cairo', 'القاهرة'], damascus: [33.51, 36.29, 'Damascus', 'دمشق'],
  makkah: [21.42, 39.83, 'Makkah', 'مكة'], madinah: [24.47, 39.61, 'Madinah', 'المدينة'], baghdad: [33.34, 44.4, 'Baghdad', 'بغداد'],
  kilwa: [-8.96, 39.5, 'Kilwa', 'كلوة'], constantinople: [41.01, 28.97, 'Constantinople', 'القسطنطينية'], hindukush: [35.66, 69.79, 'Hindu Kush', 'هندوكوش'],
  delhi: [28.55, 77.2, 'Delhi', 'دهلي'], calicut: [11.25, 75.77, 'Calicut', 'قالقوط'], male: [4.18, 73.51, 'Maldives', 'ذيبة المهل'],
  zaytun: [24.9, 118.6, 'Quanzhou', 'الزيتون'], taghaza: [23.6, -5, 'Taghaza', 'تغازى'], fez: [34.06, -4.98, 'Fez', 'فاس'],
  kufa: [32.03, 44.4, 'Kufa', 'الكوفة'], fayd: [27.12, 42.52, 'Fayd', 'فيد'], rabadha: [24.63, 41.29, 'al-Rabadha', 'الربذة'],
  basra: [30.4, 47.7, 'Basra', 'البصرة'], aqaba: [29.53, 35, 'Aqaba', 'العقبة'], aydhab: [22.32, 36.47, 'Aydhab', 'عيذاب'],
  jiddah: [21.49, 39.17, 'Jiddah', 'جدة'], tabuk: [28.38, 36.57, 'Tabuk', 'تبوك'], ula: [26.62, 37.92, 'al-Ula', 'العلا'],
  samarkand: [39.65, 66.97, 'Samarkand', 'سمرقند'], mahdia: [35.5, 11.06, 'Mahdia', 'المهدية'], xativa: [38.99, -.52, 'Xàtiva', 'شاطبة'],
  tabriz: [38.07, 46.3, 'Tabriz', 'تبريز'], fabriano: [43.34, 12.9, 'Fabriano', 'فابريانو'],
  siraf: [27.67, 52.34, 'Siraf', 'سيراف'], muscat: [23.62, 58.59, 'Muscat', 'مسقط'], kollam: [8.89, 76.58, 'Kollam', 'كولم'],
  guangzhou: [23.13, 113.26, 'Guangzhou', 'خانفو'], belitung: [-2.6, 107.6, 'Belitung', 'بليتونغ'], malacca: [2.19, 102.25, 'Malacca', 'ملقا'],
  cambay: [22.31, 72.6, 'Cambay', 'كنباية'], mangalore: [12.87, 74.84, 'Mangalore', 'منجرور'], aden: [12.79, 45.03, 'Aden', 'عدن'],
  cordoba: [37.88, -4.78, 'Córdoba', 'قرطبة'], bukhara: [39.77, 64.42, 'Bukhara', 'بخارى'], toledo: [39.86, -4.02, 'Toledo', 'طليطلة'],
  merv: [37.66, 62.19, 'Merv', 'مرو'], maragha: [37.39, 46.21, 'Maragha', 'مراغة'], timbuktu: [16.77, -3.01, 'Timbuktu', 'تنبكت'], marrakesh: [31.63, -7.99, 'Marrakesh', 'مراكش'],
};
export const place = (id: string): LatLon => [PLACES[id][0], PLACES[id][1]];

export const ROUTES: Route[] = [
  { id: 'battuta', name: 'With Ibn Battuta', ar: 'مع ابن بطوطة', when: '1325 to 1355', about: 'One man from Tangier, the roads he took, and what he had to work out along them.', load: () => import('./battuta'), stops: [
    { id: 'b-tangier', at: 'tangier', when: '1325' },
    { id: 'b-cairo', at: 'cairo', when: '1326', line: ['L', 34.88, -1.3, 36.6, 3, 36.7, 10.1, 34.7, 10.6, 32.8, 13.2, 30.4, 18.6, 32.2, 21.5, 31.2, 27, 31, 29.9] },
    { id: 'b-damascus', at: 'damascus', when: '1326', line: ['L', 27, 31.2, 25, 32.7, 22.6, 36.2, 25.3, 33.1, 29.9, 31.6, 31, 33.4, 31.5, 34.5, 31.8, 35.2] },
    { id: 'b-makkah', at: 'makkah', when: '1326', line: ['L', 30.2, 35.8, 28.38, 36.57, 26.62, 37.92, 24.47, 39.61, 22.7, 39.1] },
    { id: 'b-baghdad', at: 'baghdad', when: '1327', line: ['L', 24.5, 39.8, 27.1, 42.4, 31.9, 44.2, 30.5, 47.7, 32.6, 51.7, 29.6, 52.5, 32.2, 45] },
    { id: 'b-kilwa', at: 'kilwa', when: '1331', line: ['L', 31.9, 44, 27.1, 42.2, 21.5, 39.8, 'S', 21.4, 39, 16, 41, 12.5, 43.4, 12.7, 45, 11.5, 43.6, 11.4, 47, 12.2, 51.5, 10, 51.4, 2, 45.6, -4, 40] },
    { id: 'b-constantinople', at: 'constantinople', when: 'about 1332', line: ['S', -4, 40.3, 3, 47.4, 11, 52.2, 16.8, 54.2, 22.5, 60, 25.8, 57, 26.6, 55.6, 'L', 26.7, 53.8, 25.4, 49.6, 21.5, 40.2, 21.5, 39.2, 'S', 22.4, 37.6, 'L', 24.2, 32.9, 30, 31.4, 31.5, 34.6, 35.4, 36, 'S', 36.2, 33, 'L', 37.9, 32.5, 41.7, 35, 'S', 44.9, 36.6, 'L', 47.1, 39.5, 46.6, 47.8, 47.4, 38.6, 46.8, 31, 45, 28.5] },
    { id: 'b-hindukush', at: 'hindukush', when: '1333', line: ['L', 45.4, 28.7, 47.3, 32, 47.8, 39, 48.4, 45.2, 46.6, 52, 42.3, 59.2, 39.8, 64.4, 39.65, 67, 36.7, 66.9] },
    { id: 'b-delhi', at: 'delhi', when: '1334', line: ['L', 34.5, 69.2, 33.5, 68.4, 30, 70.2, 26.4, 67.9, 27.6, 68.9, 30.2, 71.5, 29.5, 74.5] },
    { id: 'b-calicut', at: 'calicut', when: '1342', line: ['L', 27, 79.9, 24.6, 77.6, 19.9, 75.3, 22.2, 72.9, 'S', 21, 72.2, 15.4, 73.5] },
    { id: 'b-male', at: 'male', when: '1343', line: ['S', 8.4, 74.6] },
    { id: 'b-zaytun', at: 'zaytun', when: 'about 1346', line: ['S', 6, 79, 5.6, 80.8, 12, 83, 21.4, 91.4, 15, 93.6, 5.7, 97.4, 3, 100.6, 1.2, 104.4, 11, 110.8, 21.5, 116.6] },
    { id: 'b-taghaza', at: 'taghaza', when: '1352', line: ['S', 21, 117, 10, 110, 1.1, 104.6, 2.6, 100.8, 6.1, 95, 5.4, 80.6, 8.6, 76.3, 13.4, 66, 17, 54.4, 22.5, 60.2, 26, 57, 26.7, 55.2, 'L', 29.8, 52.3, 33.2, 44.6, 34.6, 40.4, 33.6, 36.5, 31.3, 34.6, 30.2, 31.2, 31.2, 29.8, 'S', 33.4, 24, 34.6, 13, 37.4, 11.2, 38.6, 8.2, 36.2, 1.2, 35.4, -2.2, 'L', 34.2, -4.6, 31.3, -4.3] },
    { id: 'b-fez', at: 'fez', when: '1353', line: ['L', 17.3, -7, 13.6, -7.4, 16.7, -3.2, 16.3, 0, 17.5, 6.6, 23, 5.4, 27.9, -.3, 31.4, -4.2] },
  ] },
  { id: 'hajj', name: 'Roads to Makkah', ar: 'دروب الحج', when: '780 to 1430', about: 'Four caravans from four sides of the desert, and the water, stars and seasons that decided each day.', load: () => import('./hajj'), stops: [
    { id: 'h-kufa', at: 'kufa', when: 'after 750' },
    { id: 'h-fayd', at: 'fayd', when: 'after 780', line: ['L', 30.63, 43.85, 29.4, 43.56, 28.48, 43.33] },
    { id: 'h-rabadha', at: 'rabadha', when: '931', line: ['L', 25.54, 41.59] },
    { id: 'h-basra', at: 'basra', when: '9th century' },
    { id: 'h-damascus', at: 'damascus', when: '1326' },
    { id: 'h-tabuk', at: 'tabuk', when: '1326', line: ['L', 31.2, 36, 29.8, 35.8] },
    { id: 'h-ula', at: 'ula', when: '1326', line: ['L', 28.13, 37.02, 26.8, 37.95] },
    { id: 'h-madinah', at: 'madinah', when: 'every year', line: ['L', 25.3, 38.6] },
    { id: 'h-cairo', at: 'cairo', when: '1183' },
    { id: 'h-aydhab', at: 'aydhab', when: '1183', line: ['L', 27.2, 31.1, 26, 32.7, 24.6, 34] },
    { id: 'h-aqaba', at: 'aqaba', when: '1267', from: 'cairo', line: ['L', 30.05, 32.4, 29.9, 33.75] },
    { id: 'h-makkah', at: 'makkah', when: 'the 9th of Dhu al-Hijja', from: 'madinah', line: ['L', 22.7, 39.1], more: [
      ['rabadha', ['L', 22.19, 40.83, 21.93, 40.43]], ['basra', ['L', 28.4, 45.9, 26.6, 44.2, 24.8, 42.8, 21.93, 40.43]], ['aqaba', ['L', 28.5, 34.9, 26.3, 36.5, 24.1, 38.1, 22.7, 39.1]], ['aydhab', ['S', 21.5, 39.1, 'L', 21.5, 39.3]]] },
  ] },
  { id: 'paper', name: 'The paper road', ar: 'طريق الورق', when: '720 to 1350', about: 'Rags, water and lime: how a craft from China crossed the Islamic lands and changed what could be kept.', load: () => import('./paper'), stops: [
    { id: 'p-samarkand', at: 'samarkand', when: '751 and before' },
    { id: 'p-baghdad', at: 'baghdad', when: '790s', line: ['L', 37.66, 62.2, 36.2, 58.8, 35.6, 51.4, 34.8, 48.5] },
    { id: 'p-damascus', at: 'damascus', when: 'about 800', line: ['L', 34.8, 41, 35.9, 39] },
    { id: 'p-cairo', at: 'cairo', when: '866 to 1040', line: ['L', 31.8, 35.2, 31.5, 34.5, 31, 33.4] },
    { id: 'p-mahdia', at: 'mahdia', when: 'about 1050', line: ['L', 31, 29.9, 31.2, 27, 32.4, 21.5, 30.4, 18.6, 32.8, 13.2, 34.2, 10.2] },
    { id: 'p-fez', at: 'fez', when: '1190s', line: ['L', 35.7, 9.6, 36.2, 3, 34.9, -1.3] },
    { id: 'p-xativa', at: 'xativa', when: '1056', line: ['L', 35.8, -5.5, 'S', 36.2, -5.4, 'L', 37.2, -3.6, 38, -1.2] },
    { id: 'p-tabriz', at: 'tabriz', when: '1309', from: 'baghdad', line: ['L', 35.6, 45.4] },
    { id: 'p-fabriano', at: 'fabriano', when: 'after 1276', from: 'xativa', line: ['S', 38.8, .3, 40.9, 4.8, 44.2, 8.8, 'L', 44.5, 11.3] },
  ] },
  { id: 'monsoon', name: 'The monsoon sea', ar: 'بحر الرياح', when: '830 to 1500', about: 'Wait for the wind, hold the star at one height, and a sewn ship can cross half the world.', load: () => import('./monsoon'), stops: [
    { id: 'm-siraf', at: 'siraf', when: '851 to 977' },
    { id: 'm-muscat', at: 'muscat', when: '851', line: ['S', 26.4, 54.6, 26.6, 56.5, 25, 57.4] },
    { id: 'm-kollam', at: 'kollam', when: '851', line: ['S', 21, 62, 13, 71] },
    { id: 'm-guangzhou', at: 'guangzhou', when: '851', line: ['S', 6.6, 77.6, 5.5, 80.6, 6.2, 95, 3, 100.5, 1.2, 104.4, 11, 110.8, 20.8, 113.4] },
    { id: 'm-belitung', at: 'belitung', when: 'about 830', line: ['S', 11, 111.2, 3, 107.6] },
    { id: 'm-malacca', at: 'malacca', when: '15th century', line: ['S', -.4, 106, 1.1, 104.3, 1.3, 103.4] },
    { id: 'm-cambay', at: 'cambay', when: '1342', line: ['S', 3.2, 100.2, 6.3, 95, 5.3, 80.6, 7.6, 76.2, 14, 73.2, 20, 71.6, 21.4, 72.3] },
    { id: 'm-mangalore', at: 'mangalore', when: '1132 to 1149', line: ['S', 20.6, 72.2, 15.4, 73.3] },
    { id: 'm-aden', at: 'aden', when: '1271', line: ['S', 13.4, 62, 13.2, 52, 12.4, 47] },
    { id: 'm-kilwa', at: 'kilwa', when: '1300s', line: ['S', 11.6, 47, 12.2, 51.6, 10, 51.6, 2, 46, -4, 40.3] },
  ] },
  { id: 'books', name: 'Houses of books', ar: 'بيوت الكتب', when: '813 to 1608', about: 'Ten libraries and star houses, joined by the readers who walked between them.', load: () => import('./books'), stops: [
    { id: 'l-baghdad', at: 'baghdad', when: '813 to 833' }, { id: 'l-cordoba', at: 'cordoba', when: 'before 976', line: ['T'] }, { id: 'l-bukhara', at: 'bukhara', when: '990s', line: ['T'] },
    { id: 'l-cairo', at: 'cairo', when: '1005', line: ['T'] }, { id: 'l-toledo', at: 'toledo', when: '1175', line: ['T'] }, { id: 'l-merv', at: 'merv', when: '1219', line: ['T'] },
    { id: 'l-maragha', at: 'maragha', when: '1259', line: ['T'] }, { id: 'l-fez', at: 'fez', when: '1349', line: ['T'] }, { id: 'l-samarkand', at: 'samarkand', when: '1437', line: ['T'] }, { id: 'l-timbuktu', at: 'timbuktu', when: '1593', line: ['T'] },
  ] },
];

/** The drawn pieces that lead to a stop, each with its way of travel. */
export function legs(route: Route, index: number): { mode: string; line: LatLon[] }[][] {
  const stop = route.stops[index], out: { mode: string; line: LatLon[] }[][] = [];
  if (!stop.line) return out;
  for (const [from, line] of [[stop.from ?? route.stops[index - 1].at, stop.line], ...(stop.more ?? [])] as [string, Line][]) {
    const parts: { mode: string; line: LatLon[] }[] = [];
    let last = place(from);
    for (let i = 0; i < line.length;) {
      if (typeof line[i] === 'string') { parts.push({ mode: line[i++] as string, line: [last] }); continue; }
      last = [line[i++] as number, line[i++] as number]; parts[parts.length - 1].line.push(last);
    }
    parts[parts.length - 1].line.push(place(stop.at));
    out.push(parts);
  }
  return out;
}
