/**
 * Compact, Cardboard-stereo-safe 3D dock controls for Barbershop VR:
 *   - Pause / Calm Break (dims lights, stops tool SFX, pauses timer & audio, breathing circle on mirror)
 *   - Repeat (replays last spoken line)
 *   - Exit (exits VR/fullscreen and returns to React PostVrDebrief)
 */
window.AuraControls = (function () {
  let isPaused = false;
  let breatheTimer = null;

  function setLightsDimmed(dimmed) {
    const ambient = document.querySelector('#light-ambient');
    const hemi = document.querySelector('#light-hemi');
    const dir1 = document.querySelector('#light-dir1');
    if (ambient) ambient.setAttribute('intensity', dimmed ? '0.50' : '1.05');
    if (hemi) hemi.setAttribute('intensity', dimmed ? '0.40' : '0.85');
    if (dir1) dir1.setAttribute('intensity', dimmed ? '0.18' : '0.55');
  }

  function startPauseBreathing() {
    let tick = 0;
    if (breatheTimer) clearInterval(breatheTimer);
    const update = () => {
      const phase = (tick % 40) / 40;
      const cue = phase < 0.5 ? 'Breathe In...' : 'Breathe Out...';
      if (window.AuraBarberScenario && window.AuraBarberScenario.setMirror) {
        window.AuraBarberScenario.setMirror('breathe', { phase, cue });
      }
      tick += 1;
    };
    update();
    breatheTimer = setInterval(update, 120);
  }

  function stopPauseBreathing() {
    if (breatheTimer) {
      clearInterval(breatheTimer);
      breatheTimer = null;
    }
  }

  function togglePause() {
    const pauseBtn = document.querySelector('#ctrl-pause');
    const ui = window.AURA_BARBER_LOCALES.UI;
    const cfg = window.AURA_BARBER_CONFIG;
    const pack = window.AURA_BARBER_LOCALES.getPack(cfg.params.lang);

    isPaused = !isPaused;
    if (isPaused) {
      if (window.AuraBarberAudio) window.AuraBarberAudio.stopAll();
      if (window.AuraBarberScenario && window.AuraBarberScenario.pause) {
        window.AuraBarberScenario.pause();
      }
      setLightsDimmed(true);
      startPauseBreathing();
      if (pauseBtn) {
        pauseBtn.setAttribute('canvas-card', {
          label: ui.dockResume,
          bg: '#0288D1',
          border: '#7DD3FC',
        });
      }
      window.AuraSpeech.speak({
        text: window.AURA_BARBER_LOCALES.format(pack.pause_enter, { child: cfg.params.child }),
        role: 'teacher',
      });
    } else {
      stopPauseBreathing();
      setLightsDimmed(false);
      if (pauseBtn) {
        pauseBtn.setAttribute('canvas-card', {
          label: ui.dockPause,
          bg: '#1E293B',
          border: '#475569',
        });
      }
      window.AuraSpeech.speak({
        text: window.AURA_BARBER_LOCALES.format(pack.pause_resume, { child: cfg.params.child }),
        role: 'teacher',
        onEnd: () => {
          if (window.AuraBarberScenario && window.AuraBarberScenario.resume) {
            window.AuraBarberScenario.resume();
          }
        },
      });
    }
  }

  function exitToDebrief() {
    window.AuraSpeech.stop();
    if (window.AuraBarberAudio) window.AuraBarberAudio.stopAll();

    const sceneEl = document.querySelector('a-scene');
    if (sceneEl && sceneEl.is('vr-mode') && sceneEl.exitVR) {
      try { sceneEl.exitVR(); } catch {}
    }
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }

    const cfg = window.AURA_BARBER_CONFIG;
    const summary = window.AuraBarberScenario && window.AuraBarberScenario.getSummary
      ? window.AuraBarberScenario.getSummary()
      : { completed: false, feeling: '', capeWorn: false, sensorySteps: 0 };

    const target = cfg.params.returnUrl || '/vr/vr-barbershop/debrief';
    const url = new URL(target, window.location.origin);
    url.searchParams.set('completed', String(summary.completed));
    url.searchParams.set('lang', cfg.params.lang);
    if (summary.feeling) url.searchParams.set('feeling', summary.feeling);
    if (summary.capeWorn) url.searchParams.set('capeWorn', 'true');
    if (summary.sensorySteps > 0) url.searchParams.set('sensorySteps', String(summary.sensorySteps));
    window.location.href = url.toString();
  }

  function init() {
    const ui = window.AURA_BARBER_LOCALES.UI;
    const pauseBtn = document.querySelector('#ctrl-pause');
    const repeatBtn = document.querySelector('#ctrl-repeat');
    const exitBtn = document.querySelector('#ctrl-exit');

    if (pauseBtn) {
      pauseBtn.setAttribute('canvas-card', { label: ui.dockPause, bg: '#1E293B', border: '#475569', fontSize: 52 });
      pauseBtn.addEventListener('click', togglePause);
    }
    if (repeatBtn) {
      repeatBtn.setAttribute('canvas-card', { label: ui.dockRepeat, bg: '#1E293B', border: '#475569', fontSize: 52 });
      repeatBtn.addEventListener('click', () => window.AuraSpeech.repeatLast());
    }
    if (exitBtn) {
      exitBtn.setAttribute('canvas-card', { label: ui.dockExit, bg: '#7F1D1D', border: '#FCA5A5', fontSize: 52 });
      exitBtn.addEventListener('click', exitToDebrief);
    }
  }

  return { init, exitToDebrief, isPaused: () => isPaused };
})();
