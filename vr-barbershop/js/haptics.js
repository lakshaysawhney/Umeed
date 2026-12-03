/**
 * DIY-Cardboard-safe Pseudo-Haptic & External Haptic Stub.
 *
 * Designed without assuming any Cardboard motors/buttons and without triggering
 * startling head-mounted phone vibrations by default:
 *   - Visual-audio pseudo-haptics: gentle drifting cool-blue mist droplets in VR
 *   - Hardware adapter stub: dispatches `umeed:haptic` CustomEvent and invokes
 *     any registered external BLE/wearable/mister adapter.
 */
window.AuraHaptics = (function () {
  const adapters = [];
  let mistTimer = null;
  let dropletsReady = false;

  function ensureDroplets(container) {
    if (dropletsReady || !container) return;
    dropletsReady = true;
    for (let i = 0; i < 14; i++) {
      const drop = document.createElement('a-sphere');
      const x = (Math.random() - 0.5) * 0.72;
      const y = (Math.random() - 0.35) * 0.42;
      const z = (Math.random() - 0.5) * 0.18;
      const r = 0.008 + Math.random() * 0.008;
      drop.setAttribute('position', `${x.toFixed(3)} ${y.toFixed(3)} ${z.toFixed(3)}`);
      drop.setAttribute('radius', r.toFixed(4));
      drop.setAttribute('material', 'color: #BAE6FD; opacity: 0.75; transparent: true; shader: flat');
      container.appendChild(drop);
    }
  }

  function registerAdapter(fn) {
    if (typeof fn === 'function') adapters.push(fn);
  }

  function emitEvent(type, detail) {
    const payload = Object.assign({ type, timestamp: Date.now() }, detail || {});
    try {
      window.dispatchEvent(new CustomEvent('umeed:haptic', { detail: payload }));
    } catch {}
    adapters.forEach((fn) => {
      try { fn(payload); } catch {}
    });
  }

  /**
   * Water-feel haptic stub + gentle peripheral mist droplet visual cue.
   */
  function triggerWaterMist(opts) {
    const options = opts || {};
    const durationMs = options.durationMs || 950;
    const intensity = options.intensity || 0.5;
    const location = options.location || 'hair_crown';

    emitEvent('water_mist', { intensity, durationMs, location });

    const container = document.querySelector('#mist-overlay');
    if (container) {
      ensureDroplets(container);
      container.setAttribute('visible', 'true');
      if (mistTimer) clearTimeout(mistTimer);
      mistTimer = setTimeout(() => {
        container.setAttribute('visible', 'false');
        mistTimer = null;
      }, durationMs);
    }
  }

  function triggerTrimmerPulse(opts) {
    const options = opts || {};
    emitEvent('trimmer_pulse', {
      intensity: options.intensity || 0.35,
      durationMs: options.durationMs || 600,
      location: options.location || 'sideburn_area',
    });
  }

  return {
    registerAdapter,
    triggerWaterMist,
    triggerTrimmerPulse,
  };
})();
