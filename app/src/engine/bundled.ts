import type { Pack } from './types';
// The manifest is generated from the pack files by the nuqta-packs Vite plugin (packs-plugin.mjs).
export { default as manifest } from 'virtual:nuqta-packs';
// One lazy chunk per pack. Nothing here is fetched until a pack is opened.
const files = import.meta.glob<Pack>('../content/packs/*.json', { import: 'default' });
export const bodies: Record<string, () => Promise<Pack>> = Object.fromEntries(Object.entries(files).map(([path, load]) => [path.slice(path.lastIndexOf('/') + 1), load]));
