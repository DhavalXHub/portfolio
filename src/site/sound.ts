let ctx: AudioContext | null = null;
let on = false;
export const soundOn = () => on;
export function setSound(next: boolean) {
  on = next;
  if (next) {
    ctx ??= new AudioContext();
    void ctx.resume();
    tick(4);
  }
}
/** A short soft note. Off until the visitor turns sound on. */
export function tick(step = 0) {
  if (!on || !ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = 220 * 2 ** ([0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27][step % 12] / 12);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.07, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.18);
}
