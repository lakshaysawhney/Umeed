/**
 * Procedural Web Audio sensory soundscapes for Barbershop VR:
 *   - Water Spray: bandpass-filtered noise mist burst
 *   - Electric Trimmer: warm, controllable low-frequency motor buzz (gentle vs normal)
 *   - Hair Scissors: crisp metallic dual-impulse snips
 *
 * Uses a single unlocked AudioContext so mobile Chrome/Safari play reliably.
 */
window.AuraBarberAudio = (function () {
  const cfg = window.AURA_BARBER_CONFIG;
  let ctx = null;
  let noiseBuf = null;
  let activeTrimmer = null;
  let scissorTimer = null;

  function soundDisabled() {
    return cfg && cfg.params && cfg.params.sound === false;
  }

  function ensureContext() {
    if (soundDisabled()) return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!ctx) ctx = new Ctx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function unlock() {
    ensureContext();
  }

  window.addEventListener('pointerdown', unlock, { once: true, passive: true });
  window.addEventListener('touchstart', unlock, { once: true, passive: true });

  function getNoiseBuffer(audioCtx) {
    if (noiseBuf && noiseBuf.sampleRate === audioCtx.sampleRate) return noiseBuf;
    const len = audioCtx.sampleRate * 1.5;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuf = buf;
    return buf;
  }

  /**
   * Soft water spray mist ("psssshh") with gentle attack/decay.
   */
  function playSpray(durationMs = 550, gainLevel = 0.14) {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const durSec = Math.max(0.25, durationMs / 1000);
    const now = audioCtx.currentTime;

    const src = audioCtx.createBufferSource();
    src.buffer = getNoiseBuffer(audioCtx);

    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3200, now);
    bp.Q.setValueAtTime(1.1, now);

    const hp = audioCtx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1200, now);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durSec);

    src.connect(bp);
    bp.connect(hp);
    hp.connect(gain);
    gain.connect(audioCtx.destination);

    src.start(now);
    src.stop(now + durSec + 0.02);
  }

  /**
   * Starts a continuous, calm electric trimmer buzz with smooth fade-in.
   */
  function startTrimmer(gainLevel = 0.045) {
    stopTrimmer();
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(112, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(224, now);

    // Subtle organic motor vibrato
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.5, now);
    lfoGain.gain.setValueAtTime(3.2, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);

    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(460, now);
    lp.Q.setValueAtTime(1.4, now);

    const master = audioCtx.createGain();
    master.gain.setValueAtTime(0.0005, now);
    master.gain.linearRampToValueAtTime(gainLevel, now + 0.35);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(master);
    master.connect(audioCtx.destination);

    osc1.start(now);
    osc2.start(now);
    lfo.start(now);

    activeTrimmer = { osc1, osc2, lfo, master };
  }

  function setTrimmerGain(gainLevel) {
    if (!activeTrimmer || !ctx) return;
    const now = ctx.currentTime;
    activeTrimmer.master.gain.cancelScheduledValues(now);
    activeTrimmer.master.gain.setValueAtTime(activeTrimmer.master.gain.value, now);
    activeTrimmer.master.gain.linearRampToValueAtTime(gainLevel, now + 0.25);
  }

  function stopTrimmer() {
    if (!activeTrimmer) return;
    const ref = activeTrimmer;
    activeTrimmer = null;
    try {
      if (ctx) {
        const now = ctx.currentTime;
        ref.master.gain.cancelScheduledValues(now);
        ref.master.gain.setValueAtTime(Math.max(0.0005, ref.master.gain.value), now);
        ref.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        setTimeout(() => {
          try { ref.osc1.stop(); } catch {}
          try { ref.osc2.stop(); } catch {}
          try { ref.lfo.stop(); } catch {}
        }, 200);
      }
    } catch {}
  }

  /**
   * Single crisp metallic scissor snip ("shhk-tink").
   */
  function playSingleSnip(gainLevel = 0.08) {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const src = audioCtx.createBufferSource();
    src.buffer = getNoiseBuffer(audioCtx);

    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2600, now);
    bp.Q.setValueAtTime(4.5, now);

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gainLevel, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    src.connect(bp);
    bp.connect(g);
    g.connect(audioCtx.destination);

    src.start(now);
    src.stop(now + 0.1);
  }

  function playScissorSnips(count = 4, intervalMs = 650, gainLevel = 0.08) {
    stopScissors();
    let remaining = count;
    const fire = () => {
      if (remaining <= 0) {
        stopScissors();
        return;
      }
      playSingleSnip(gainLevel);
      remaining -= 1;
    };
    fire();
    if (remaining > 0) {
      scissorTimer = setInterval(fire, intervalMs);
    }
  }

  function stopScissors() {
    if (scissorTimer) {
      clearInterval(scissorTimer);
      scissorTimer = null;
    }
  }

  function stopAll() {
    stopTrimmer();
    stopScissors();
  }

  return {
    unlock,
    playSpray,
    startTrimmer,
    setTrimmerGain,
    stopTrimmer,
    playScissorSnips,
    stopScissors,
    stopAll,
  };
})();
