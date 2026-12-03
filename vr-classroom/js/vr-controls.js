/**
 * Compact, Cardboard-stereo-safe 3D desk controls:
 *   - Pause / Calm Break (dims lights, pauses scenario & audio, breathing cue)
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
    if (ambient) ambient.setAttribute('intensity', dimmed ? '0.55' : '1.1');
    if (hemi) hemi.setAttribute('intensity', dimmed ? '0.45' : '0.9');
    if (dir1) dir1.setAttribute('intensity', dimmed ? '0.2' : '0.6');
  }

  function startPauseBreathing() {
    let tick = 0;
    if (breatheTimer) clearInterval(breatheTimer);
    const update = () => {
      const phase = (tick % 40) / 40;
      const cue = phase < 0.5 ? 'Breathe In...' : 'Breathe Out...';
      if (window.AuraScenario && window.AuraScenario.setBlackboard) {
        window.AuraScenario.setBlackboard('breathe', { phase, cue });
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
    const ui = window.AURA_LOCALES.UI;
    const cfg = window.AURA_CONFIG;
    const pack = window.AURA_LOCALES.getPack(cfg.params.lang);

    isPaused = !isPaused;
    if (isPaused) {
      if (window.AuraScenario && window.AuraScenario.pause) window.AuraScenario.pause();
      setLightsDimmed(true);
      startPauseBreathing();
      if (pauseBtn) {
        pauseBtn.setAttribute('canvas-card', {
          label: ui.dockResume,
          bg: '#0288D1',
          border: '#7DD3FC',
        });
      }
      // Temporarily allow pause prompt audio while paused
      window.AuraSpeech.speak({
        text: window.AURA_LOCALES.format(pack.pause_enter, { child: cfg.params.child }),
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
        text: window.AURA_LOCALES.format(pack.pause_resume, { child: cfg.params.child }),
        role: 'teacher',
        onEnd: () => {
          if (window.AuraScenario && window.AuraScenario.resume) window.AuraScenario.resume();
        },
      });
    }
  }

  function exitToDebrief() {
    window.AuraSpeech.stop();
    const sceneEl = document.querySelector('a-scene');
    if (sceneEl && sceneEl.is('vr-mode') && sceneEl.exitVR) {
      try { sceneEl.exitVR(); } catch {}
    }
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }

    const cfg = window.AURA_CONFIG;
    const summary = window.AuraScenario && window.AuraScenario.getSummary
      ? window.AuraScenario.getSummary()
      : { completed: false, peersGreeted: 0, feeling: '', notebookChecked: false, rulesPracticed: false };

    const target = cfg.params.returnUrl || '/vr/vr-classroom/debrief';
    const url = new URL(target, window.location.origin);
    url.searchParams.set('completed', String(summary.completed));
    url.searchParams.set('peersGreeted', String(summary.peersGreeted));
    url.searchParams.set('lang', cfg.params.lang);
    if (summary.feeling) url.searchParams.set('feeling', summary.feeling);
    if (summary.notebookChecked) url.searchParams.set('notebookChecked', 'true');
    if (summary.rulesPracticed) url.searchParams.set('rulesPracticed', 'true');
    window.location.href = url.toString();
  }

  function init() {
    const ui = window.AURA_LOCALES.UI;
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
