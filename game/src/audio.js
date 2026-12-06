// Small WebAudio bleeps, no audio files: a click, a pickup chime, a soft error
// buzz and a little wind-up arpeggio for the win. Created lazily on the first
// user gesture, so browsers never block it.
let context = null;

function audioContext() {
  if (context === null) {
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      context = new AudioContext();
    } catch {
      context = false;
    }
  }
  return context || null;
}

function tone(frequency, seconds, type, delay, gainValue) {
  const ctx = audioContext();
  if (ctx === null) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.05);
}

export function createAudio() {
  return {
    unlock() {
      const ctx = audioContext();
      if (ctx !== null && ctx.state === 'suspended') void ctx.resume();
    },
    click() {
      tone(660, 0.06, 'triangle', 0, 0.08);
    },
    pickup() {
      tone(523, 0.09, 'sine', 0, 0.12);
      tone(784, 0.12, 'sine', 0.07, 0.12);
    },
    error() {
      tone(180, 0.14, 'square', 0, 0.05);
    },
    unlock_puzzle() {
      tone(392, 0.1, 'triangle', 0, 0.1);
      tone(523, 0.1, 'triangle', 0.09, 0.1);
      tone(659, 0.16, 'triangle', 0.18, 0.1);
    },
    win() {
      [523, 659, 784, 1047, 1319].forEach((frequency, index) => {
        tone(frequency, 0.22, 'triangle', index * 0.11, 0.12);
      });
    },
  };
}
