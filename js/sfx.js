/* ==========================================================================
   LEGEND OF OOP — FANTASY BGM & LAYERED SFX AUDIO ENGINE (Web Audio API)
   100% Offline & Zero External MP3s — Works identically via file:// & HTTPS!
   ========================================================================== */

(function () {
  let ctx = null;
  let sfxEnabled = true;
  let bgmEnabled = true;
  let bgmMode = 'kingdom'; // 'kingdom' | 'battle'
  let bgmTimer = null;
  let bgmStep = 0;
  let bgmGainNode = null;

  // Mystical Nusantara-Fantasy pentatonic / minor-9th harp patterns (Hz)
  const KINGDOM_NOTES = [
    293.66, 349.23, 440.00, 523.25, 440.00, 349.23,
    261.63, 329.63, 392.00, 493.88, 392.00, 329.63,
    220.00, 261.63, 329.63, 440.00, 392.00, 329.63,
    246.94, 293.66, 392.00, 440.00, 349.23, 293.66
  ];

  const BATTLE_NOTES = [
    146.83, 220.00, 293.66, 261.63, 220.00, 293.66, 329.63, 293.66,
    130.81, 196.00, 261.63, 246.94, 196.00, 261.63, 293.66, 261.63,
    116.54, 174.61, 233.08, 220.00, 174.61, 233.08, 261.63, 220.00,
    110.00, 164.81, 220.00, 261.63, 329.63, 293.66, 261.63, 220.00
  ];

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      bgmGainNode = ctx.createGain();
      bgmGainNode.gain.value = 0.095;
      bgmGainNode.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, type, duration, gainPeak = 0.14, delay = 0, endFreq = null, dest = null) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), t0 + duration);
    }
    g.gain.setValueAtTime(0.0008, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);
    osc.connect(g);
    g.connect(dest || c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  function playNoise(duration, filterType, startFreq, endFreq, gainPeak = 0.14, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const sampleCount = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, sampleCount, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = filterType;
    const t0 = c.currentTime + delay;
    filter.frequency.setValueAtTime(startFreq, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);

    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }

  /* ---------------- PROCEDURAL FANTASY BGM LOOP ---------------- */
  function tickBGM() {
    if (!bgmEnabled) return;
    const c = ensureCtx();
    if (!c || c.state !== 'running') return;

    if (bgmMode === 'battle') {
      const note = BATTLE_NOTES[bgmStep % BATTLE_NOTES.length];
      // Plucked rhythmic bass-harp + subtle drum thump on beats 0 & 4
      playTone(note, 'triangle', 0.24, 0.38, 0, null, bgmGainNode);
      if (bgmStep % 4 === 0) {
        playTone(note * 0.5, 'sine', 0.22, 0.48, 0, 58, bgmGainNode);
      }
      if (bgmStep % 8 === 0) {
        playTone(note * 2, 'sine', 0.45, 0.22, 0.04, null, bgmGainNode);
      }
    } else {
      const note = KINGDOM_NOTES[bgmStep % KINGDOM_NOTES.length];
      // Enchanted crystal harp arpeggio
      playTone(note, 'triangle', 0.72, 0.34, 0, null, bgmGainNode);
      if (bgmStep % 6 === 0) {
        // Warm low twilight pad note every bar
        playTone(note * 0.5, 'sine', 1.85, 0.38, 0, null, bgmGainNode);
      }
    }
    bgmStep++;
  }

  function startBGM(mode) {
    if (mode) bgmMode = mode;
    if (!bgmEnabled) return;
    ensureCtx();
    stopBGMInterval();
    const tempoMs = bgmMode === 'battle' ? 230 : 420;
    tickBGM();
    bgmTimer = setInterval(tickBGM, tempoMs);
  }

  function stopBGMInterval() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  window.FantasySFX = {
    isEnabled: () => sfxEnabled,
    isBgmEnabled: () => bgmEnabled,

    unlockAudio() {
      ensureCtx();
      if (bgmEnabled && !bgmTimer) startBGM(bgmMode);
    },

    setBgmMode(mode) {
      const next = mode === 'battle' ? 'battle' : 'kingdom';
      if (next === bgmMode && bgmTimer) return;
      bgmMode = next;
      if (bgmEnabled && ctx) startBGM(bgmMode);
    },

    toggle() {
      sfxEnabled = !sfxEnabled;
      if (sfxEnabled) this.click();
      return sfxEnabled;
    },

    toggleBgm() {
      bgmEnabled = !bgmEnabled;
      if (bgmEnabled) {
        startBGM(bgmMode);
      } else {
        stopBGMInterval();
      }
      return bgmEnabled;
    },

    /* ---- LAYERED FANTASY SFX ---- */
    click() {
      if (!sfxEnabled) return;
      playTone(640, 'triangle', 0.075, 0.09, 0, 860);
    },

    harp() {
      if (!sfxEnabled) return;
      const chord = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
      chord.forEach((f, i) => playTone(f, 'triangle', 0.55, 0.11, i * 0.065));
    },

    portalEnter() {
      if (!sfxEnabled) return;
      const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
      notes.forEach((f, i) => playTone(f, 'triangle', 0.48, 0.11, i * 0.06));
      playNoise(0.35, 'bandpass', 1200, 3200, 0.06, 0.05);
    },

    tutorialStep() {
      if (!sfxEnabled) return;
      playTone(523.25, 'sine', 0.14, 0.1, 0);
      playTone(783.99, 'triangle', 0.22, 0.11, 0.08);
    },

    sword() {
      if (!sfxEnabled) return;
      // Air slash whoosh + steel clang + impact
      playNoise(0.16, 'bandpass', 2600, 620, 0.16, 0);
      playTone(980, 'triangle', 0.14, 0.12, 0.02, 320);
      playTone(180, 'sawtooth', 0.14, 0.11, 0.05, 65);
    },

    fireball() {
      if (!sfxEnabled) return;
      // Fiery roar sweep + crackle explosion
      playNoise(0.38, 'lowpass', 1800, 240, 0.22, 0);
      playTone(260, 'sawtooth', 0.28, 0.13, 0, 72);
      playTone(540, 'triangle', 0.22, 0.09, 0.06, 150);
    },

    shield() {
      if (!sfxEnabled) return;
      // Crystalline barrier dome + golden bell
      playTone(587.33, 'sine', 0.26, 0.13, 0, 880);
      playTone(880.0, 'triangle', 0.32, 0.12, 0.05, 1174.66);
      playTone(1318.5, 'sine', 0.28, 0.07, 0.1);
    },

    anvil() {
      if (!sfxEnabled) return;
      // Blacksmith hammer strike for Quest 2 Forge
      playTone(1120, 'triangle', 0.22, 0.14, 0, 720);
      playTone(1680, 'sine', 0.28, 0.09, 0.01, 1480);
      playNoise(0.08, 'highpass', 1800, 4200, 0.1, 0);
    },

    error() {
      if (!sfxEnabled) return;
      playTone(195, 'sawtooth', 0.17, 0.14, 0, 125);
      playTone(148, 'square', 0.22, 0.11, 0.11, 92);
      playNoise(0.14, 'bandpass', 600, 220, 0.1, 0.04);
    },

    heal() {
      if (!sfxEnabled) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 'sine', 0.24, 0.1, i * 0.07));
    },

    victory() {
      if (!sfxEnabled) return;
      const fanfare = [
        { f: 523.25, d: 0.2, t: 0 },
        { f: 659.25, d: 0.2, t: 0.1 },
        { f: 783.99, d: 0.22, t: 0.2 },
        { f: 1046.5, d: 0.55, t: 0.32 },
        { f: 783.99, d: 0.45, t: 0.32 }
      ];
      fanfare.forEach((n) => playTone(n.f, 'triangle', n.d, 0.13, n.t));
    }
  };
})();
