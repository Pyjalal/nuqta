export type IconName = 'star8'|'hex'|'crescent'|'mihrab'|'book'|'compass'|'minaret'|'beads'|'calendar'|'drop'|'scale'|'map'|'mic'|'path'|'spark'|'flame'|'check'|'lock'|'gear'|'search'|'play'|'pause'|'back'|'arrow'|'pin'|'more';
const paths: Record<IconName, string> = {
 star8:'M12 2 15 5 19 5 19 9 22 12 19 15 19 19 15 19 12 22 9 19 5 19 5 15 2 12 5 9 5 5 9 5Z',
 hex:'M12 2 21 7 21 17 12 22 3 17 3 7Z', crescent:'M19 4A9 9 0 1 0 20 19A10 10 0 0 1 19 4Z',
 mihrab:'M4 21V11Q4 6 12 2Q20 6 20 11V21M8 21V12Q8 9 12 7Q16 9 16 12V21M2 21H22',
 book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21M5 9H8M16 9H19',
 compass:'M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2M16 8 14 14 8 16 10 10Z',
 minaret:'M8 21V9H16V21M7 9H17L12 3ZM10 3V1M6 21H18M10 13H14',
 beads:'M12 3A8 8 0 1 0 20 11M12 3H13M19 5H20M9 21 12 23 15 21',
 calendar:'M4 5H20V21H4ZM4 10H20M8 2V7M16 2V7M8 14H9M15 14H16M8 18H9',
 drop:'M12 2Q9 7 5 12A8 8 0 1 0 19 12Q15 7 12 2Z',
 scale:'M12 3V21M7 21H17M3 7H21M6 7 2 15H10ZM18 7 14 15H22Z',
 map:'M2 5 8 2 16 5 22 2V19L16 22 8 19 2 22ZM8 2V19M16 5V22',
 mic:'M8 5A4 4 0 0 1 16 5V12A4 4 0 0 1 8 12ZM5 11V12A7 7 0 0 0 19 12V11M12 19V23M8 23H16',
 path:'M5 21H15A5 5 0 0 0 15 11H9A4 4 0 0 1 9 3H19M16 1 19 3 16 6',
 spark:'M12 2 14 9 22 12 14 14 12 22 10 14 2 12 10 9Z',
 flame:'M12 2 19 12 16 21H8L5 12ZM12 10 15 16 12 20 9 16Z',
 check:'M4 12 9 17 20 6',lock:'M5 10H19V22H5ZM8 10V6A4 4 0 0 1 16 6V10M12 15V18',
 gear:'M12 2 15 5 19 5 19 9 22 12 19 15 19 19 15 19 12 22 9 19 5 19 5 15 2 12 5 9 5 5 9 5ZM12 8A4 4 0 1 0 12 16A4 4 0 1 0 12 8',
 search:'M10 2A8 8 0 1 0 10 18A8 8 0 1 0 10 2M16 16 22 22',
 play:'M7 3 21 12 7 21Z', pause:'M7 3V21M17 3V21', back:'M15 4 7 12 15 20M7 12H22',arrow:'M9 4 17 12 9 20',pin:'M12 22Q4 13 4 9A8 8 0 0 1 20 9Q20 13 12 22ZM12 6A3 3 0 1 0 12 12A3 3 0 1 0 12 6',more:'M4 4H9V9H4ZM15 4H20V9H15ZM4 15H9V20H4ZM15 15H20V20H15Z'
};
export function Icon({name,size=24}: {name: string; size?: number}) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={paths[name as IconName] || paths.star8}/></svg>; }
