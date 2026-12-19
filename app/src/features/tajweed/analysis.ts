export type Pause = { start: number; end: number };
export type Analysis = { duration: number; envelope: number[]; pauses: Pause[]; evenness: number; voiced: number; lead: number };
/** 10 ms RMS windows; silence longer than 250 ms within the voiced span. */
export function analyseChannels(channels: Float32Array[], sampleRate: number): Analysis {
  if (!channels.length || sampleRate <= 0 || !channels[0].length) throw new Error('The recording contains no audio.');
  const hop = Math.max(1, Math.round(sampleRate * .01));
  const rms: number[] = [];
  for (let i = 0; i < channels[0].length; i += hop) {
    const end = Math.min(channels[0].length, i + hop);
    let energy = 0;
    for (const channel of channels) for (let j = i; j < end; j++) energy += channel[j] * channel[j];
    rms.push(Math.sqrt(energy / ((end - i) * channels.length)));
  }
  const peak = Math.max(...rms);
  const threshold = Math.max(.006, peak * .075);
  const start = rms.findIndex(value => value > threshold);
  let end = rms.length - 1;
  while (end >= 0 && rms[end] <= threshold) end--;
  if (start < 0 || end - start < 20) throw new Error('No clear recitation was detected. Move closer to the microphone and record again.');
  const frame = hop / sampleRate;
  const envelope = rms.slice(start, end + 1).map(value => value / peak);
  const duration = Math.min(channels[0].length / sampleRate, (end + 1) * frame) - start * frame;
  const pauses: Pause[] = [];
  let silence = -1;
  for (let i = start; i <= end + 1; i++) {
    if (i <= end && rms[i] <= threshold) { if (silence < 0) silence = i; }
    else if (silence >= 0) {
      if ((i - silence) * frame > .25) pauses.push({ start: (silence - start) * frame, end: (i - start) * frame });
      silence = -1;
    }
  }
  const phrases: number[] = [];
  let previous = 0;
  for (const pause of pauses) { phrases.push(pause.start - previous); previous = pause.end; }
  phrases.push(duration - previous);
  const mean = phrases.reduce((a, b) => a + b, 0) / phrases.length;
  const deviation = Math.sqrt(phrases.reduce((a, b) => a + (b - mean) ** 2, 0) / phrases.length);
  return { duration, envelope, pauses, evenness: mean > 0 ? deviation / mean : 0, voiced: phrases.reduce((a,b) => a+b,0), lead: start * frame };
}
export function comparePacing(user: Analysis, reference?: Analysis): string[] {
  const feedback = [`Your recitation lasts ${user.duration.toFixed(1)} seconds, with ${user.pauses.length} ${user.pauses.length === 1 ? 'pause' : 'pauses'} longer than 250 ms. Leading and trailing silence are excluded.`];
  if (!reference) { feedback.push('Reference comparison is unavailable. Your waveform and pause markers are shown for self-review.'); return feedback; }
  const speed = reference.duration / user.duration;
  const percent = Math.round(Math.abs(speed - 1) * 100);
  feedback.push(percent < 8 ? 'Your overall pace is close to the reference.' : `You recited about ${percent}% ${speed > 1 ? 'faster' : 'slower'} than the reference. Listen again and try a comfortable, steady pace.`);
  const centers = (a: Analysis) => a.pauses.map(p => (p.start + p.end) / 2 / a.duration);
  const u = centers(user), r = centers(reference);
  const unmatched = u.filter(position => !r.some(other => Math.abs(position - other) < .09));
  const missed = r.filter(position => !u.some(other => Math.abs(position - other) < .09));
  if (unmatched.length) feedback.push(`You paused where the reciter continued in ${unmatched.length} ${unmatched.length === 1 ? 'place' : 'places'}. Compare the marked positions below.`);
  if (missed.length) feedback.push(`The reference has ${missed.length} ${missed.length === 1 ? 'pause' : 'pauses'} without a nearby pause in your recording.`);
  if (!unmatched.length && !missed.length) feedback.push('Your pause positions broadly follow the reference. These positions are approximate time comparisons, not word alignment.');
  if (user.pauses.length > 0 && reference.pauses.length > 0) feedback.push(user.evenness > reference.evenness + .2 ? 'Your phrase lengths vary more than the reference. Listen for a steadier rhythm between pauses.' : 'Your phrase-length variation is similar to, or lower than, the reference.');
  else feedback.push('A longer passage with several pauses is needed to compare pacing evenness.');
  return feedback;
}
export async function decodeAudio(blob: Blob): Promise<Analysis> {
  if (!window.AudioContext) throw new Error('Audio analysis is not supported in this browser. Try a current browser.');
  const context = new AudioContext();
  try {
    const buffer = await context.decodeAudioData(await blob.arrayBuffer());
    return analyseChannels(Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i)), buffer.sampleRate);
  } finally { await context.close(); }
}
