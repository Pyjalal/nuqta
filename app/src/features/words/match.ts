// Splits an ayah into its words for "Words of the Qur'an". The same file runs in the browser, to find the
// highlighted word of an example, and in content/words, to number the words when they are counted.
// It reads text only. It never produces or alters any Qur'an text.

/** Letter skeleton: drops vowel and recitation marks, unifies alef, yeh and hamza carriers. Used to line up editions. */
export function skeleton(s: string): string {
  let out = '';
  for (const c of s.normalize('NFC')) {
    if (c === '\u0670' || c === 'أ' || c === 'إ' || c === 'آ' || c === 'ٱ') out += 'ا';
    else if (c === 'ؤ') out += 'و';
    else if (c === 'ئ' || c === 'ى') out += 'ي';
    else if (/\p{Mn}/u.test(c) || c === 'ـ' || /[\u06D6-\u06ED\u0653-\u065F]/.test(c)) continue;
    else out += c;
  }
  return out;
}

/** Is this token a word? Stop and pause signs standing alone are not. */
export const isWord = (t: string): boolean => /\p{L}/u.test(t.replace(/[\u06D6-\u06ED]/g, ''));

/** The words of an ayah, in order. */
export function words(text: string): string[] {
  return text.replace(/^\uFEFF/, '').split(/\s+/).filter(isWord);
}
