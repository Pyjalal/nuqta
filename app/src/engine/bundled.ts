import type { Pack } from './types';
export default Object.values(import.meta.glob<Pack>('../content/packs/*.json', {eager:true, import:'default'}));
