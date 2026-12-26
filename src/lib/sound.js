// Short square-wave blips, made on the spot. Only heard when switched on.
const tunes = {
  jump: [[300, 0], [520, 0.05], [700, 0.1]],
  coin: [[990, 0], [1320, 0.07]],
  open: [[330, 0], [440, 0.08], [660, 0.16], [880, 0.24]],
  start: [[262, 0], [330, 0.09], [392, 0.18], [523, 0.27]],
};

let context;

export function blip(name) {
  context ??= new AudioContext();
  for (const [pitch, wait] of tunes[name]) {
    const tone = context.createOscillator();
    const level = context.createGain();
    const at = context.currentTime + wait;
    tone.type = "square";
    tone.frequency.value = pitch;
    level.gain.setValueAtTime(0.05, at);
    level.gain.exponentialRampToValueAtTime(0.0001, at + 0.13);
    tone.connect(level).connect(context.destination);
    tone.start(at);
    tone.stop(at + 0.14);
  }
}
