/* ==========================================================================
   WEB AUDIO FANTASY SFX ENGINE (Zero external MP3 files, 100% offline!)
   ========================================================================== */

(function () {
  let ctx = null;
  let enabled = true;

  function getCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, type, duration, gainPeak = 0.14, delay = 0, endFreq = null) {
    const c = getCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  window.FantasySFX = {
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      if (enabled) this.click();
      return enabled;
    },
    click() {
      tone(580, 'triangle', 0.08, 0.08, 0, 740);
    },
    sword() {
      tone(420, 'sawtooth', 0.14, 0.12, 0, 110);
      tone(880, 'triangle', 0.12, 0.09, 0.03, 240);
    },
    fireball() {
      tone(220, 'sawtooth', 0.28, 0.14, 0, 75);
      tone(520, 'sine', 0.22, 0.1, 0.04, 160);
    },
    shield() {
      tone(660, 'sine', 0.18, 0.13, 0, 990);
      tone(990, 'triangle', 0.22, 0.1, 0.07, 1320);
    },
    error() {
      tone(190, 'sawtooth', 0.18, 0.14, 0, 120);
      tone(145, 'square', 0.22, 0.11, 0.1, 95);
    },
    heal() {
      tone(523, 'sine', 0.15, 0.1, 0);
      tone(659, 'sine', 0.15, 0.1, 0.09);
      tone(784, 'sine', 0.22, 0.12, 0.18);
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => tone(n, 'triangle', 0.26, 0.13, i * 0.1));
    }
  };
})();
