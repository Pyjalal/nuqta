// Large downloaded sources are kept as Brotli (.json.br): the bytes inside are exactly what the source sent.
// To read one by hand: node -e "import('./content/raw.mjs').then(m => console.log(m.readText('content/raw/adhkar-ara-muslim.json.br')))"
import { readFileSync } from 'node:fs';
import { brotliCompressSync, brotliDecompressSync, constants } from 'node:zlib';

export function compress(text) {
  const bytes = Buffer.from(text);
  return brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: bytes.length } });
}
export function readText(file) {
  const bytes = readFileSync(file);
  return (String(file).endsWith('.br') ? brotliDecompressSync(bytes) : bytes).toString('utf8');
}
export const readJson = file => JSON.parse(readText(file));
