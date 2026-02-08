// Simple synthesizer to avoid needing external assets immediately
const playTone = (freq, type, duration) => {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.value = freq;
  osc.connect(gain);
  gain.connect(ctx.destination);
  
  osc.start();
  gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + duration);
  osc.stop(ctx.currentTime + duration);
};

export const SoundService = {
  playStart: () => playTone(523.25, 'sine', 0.5), // C5
  playComplete: () => {
    playTone(523.25, 'sine', 0.2);
    setTimeout(() => playTone(659.25, 'sine', 0.4), 200); // E5
  },
  playClick: () => playTone(800, 'triangle', 0.05),
};