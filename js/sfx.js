/**
 * 8-Bit Retro Web Audio SFX Synthesizer
 * No requiere archivos externos y se desbloquea automáticamente al primer clic/tecla.
 */
window.SFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'square', volume = 0.08, delay = 0, freqEnd = null) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  return {
    isEnabled() {
      return enabled;
    },
    toggle() {
      enabled = !enabled;
      if (enabled) this.select();
      return enabled;
    },
    select() {
      tone(520, 0.055, 'square', 0.055, 0, 680);
    },
    click() {
      tone(660, 0.06, 'square', 0.06, 0, 880);
    },
    errorBeep() {
      tone(240, 0.09, 'sawtooth', 0.07, 0);
      tone(190, 0.14, 'sawtooth', 0.07, 0.09);
    },
    correct() {
      // Classic upbeat arcade arpeggio
      tone(523.25, 0.08, 'square', 0.075, 0.0);   // C5
      tone(659.25, 0.08, 'square', 0.075, 0.075); // E5
      tone(783.99, 0.09, 'square', 0.08, 0.15);   // G5
      tone(1046.5, 0.22, 'square', 0.085, 0.23);  // C6
    },
    wrong() {
      tone(260, 0.13, 'sawtooth', 0.075, 0.0, 210);
      tone(195, 0.22, 'sawtooth', 0.08, 0.13, 130);
    },
    slime() {
      // Squishy bubbly retro glide
      tone(180, 0.14, 'triangle', 0.08, 0.0, 420);
      tone(340, 0.16, 'sine', 0.065, 0.11, 150);
      tone(260, 0.18, 'triangle', 0.06, 0.24, 480);
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 659.25, 1046.5];
      const times = [0, 0.09, 0.18, 0.28, 0.37];
      const durs = [0.08, 0.08, 0.09, 0.08, 0.32];
      notes.forEach((n, i) => tone(n, durs[i], 'square', 0.075, times[i]));
    },
  };
})();
