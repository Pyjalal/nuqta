declare module 'virtual:nuqta-packs' {
  const manifest: import('./types').ManifestPack[];
  export default manifest;
}
declare module 'virtual:nuqta-pack-sources' {
  const sources: Record<string, (import('./types').Pack['sources'][number] & { reviewed: boolean })[]>;
  export default sources;
}
