// A small gzip reader for browsers without DecompressionStream (Safari 16.2 and 16.3). Loaded only there.
const lengthBase = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const lengthBits = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const distBase = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const lengthOrder = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

type Code = { counts: number[]; symbols: number[] };
function code(sizes: number[]): Code {
  const counts = new Array<number>(16).fill(0), symbols: number[] = [];
  for (const size of sizes) if (size) counts[size]++;
  for (let size = 1; size < 16; size++) sizes.forEach((s, symbol) => { if (s === size) symbols.push(symbol); });
  return { counts, symbols };
}
const fixed = [code(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)), code(new Array<number>(30).fill(5))];

/** Reads files made by app/search-index.mjs: one gzip member with a plain ten-byte header. */
export function gunzip(input: Uint8Array): Uint8Array {
  if (input[0] !== 0x1f || input[1] !== 0x8b || input[3] !== 0) throw new Error('Not a plain gzip file');
  const size = new DataView(input.buffer, input.byteOffset + input.length - 4).getUint32(0, true);
  const out = new Uint8Array(size);
  let at = 0, position = 80;
  const bits = (n: number) => { let value = 0; for (let i = 0; i < n; i++, position++) value |= (input[position >> 3] >> (position & 7) & 1) << i; return value; };
  const symbol = ({ counts, symbols }: Code) => {
    for (let size = 1, value = 0, first = 0, index = 0; size < 16; size++) {
      value |= bits(1);
      if (value - first < counts[size]) return symbols[index + value - first];
      index += counts[size]; first = (first + counts[size]) << 1; value <<= 1;
    }
    throw new Error('Damaged gzip file');
  };
  for (let final = 0; !final;) {
    final = bits(1);
    const type = bits(2);
    if (type === 0) {
      const start = (position + 7 >> 3) + 4, length = input[start - 4] | input[start - 3] << 8;
      out.set(input.subarray(start, start + length), at);
      at += length; position = (start + length) * 8;
      continue;
    }
    let [literals, distances] = fixed;
    if (type === 2) {
      const literalCount = bits(5) + 257, distanceCount = bits(5) + 1, orderCount = bits(4) + 4;
      const orderSizes = new Array<number>(19).fill(0);
      for (let i = 0; i < orderCount; i++) orderSizes[lengthOrder[i]] = bits(3);
      const order = code(orderSizes), sizes: number[] = [];
      while (sizes.length < literalCount + distanceCount) {
        const next = symbol(order);
        if (next < 16) sizes.push(next);
        else if (next === 16) sizes.push(...new Array<number>(bits(2) + 3).fill(sizes[sizes.length - 1]));
        else sizes.push(...new Array<number>(next === 17 ? bits(3) + 3 : bits(7) + 11).fill(0));
      }
      literals = code(sizes.slice(0, literalCount)); distances = code(sizes.slice(literalCount));
    }
    for (let next = symbol(literals); next !== 256; next = symbol(literals)) {
      if (next < 256) { out[at++] = next; continue; }
      const length = lengthBase[next - 257] + bits(lengthBits[next - 257]);
      const far = symbol(distances), distance = distBase[far] + bits(far < 4 ? 0 : (far >> 1) - 1);
      for (let i = 0; i < length; i++, at++) out[at] = out[at - distance];
    }
  }
  return out;
}
