/**
 * Mobile entry flow: rotate-to-landscape -> tap-to-enter-VR -> fullscreen +
 * stereo split + head tracking. Desktop is untouched (both gates stay
 * hidden there).
 *
 * Why this exists instead of relying on A-Frame's default corner VR
 * button: that button doesn't prompt orientation, is easy to miss, and
 * (on iOS) doesn't request the DeviceMotion/DeviceOrientation permission
 * that's required before head tracking will work at all. This wraps all
 * of that into one obvious tap, which also matters for the target
 * audience — small, easy-to-miss UI is a bad fit for kids with attention
 * differences.
 */
(function () {
  function isMobileLike() {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 0 && /Mobi/i.test(navigator.userAgent));
  }

  if (!isMobileLike()) return; // desktop: leave both gates hidden, do nothing else

  const rotateGate = document.querySelector('#rotate-gate');
  const enterGate = document.querySelector('#enter-vr-gate');
  const enterBtn = document.querySelector('#enter-vr-btn');

  function isPortrait() {
    return window.matchMedia('(orientation: portrait)').matches;
  }

  function refreshGates() {
    const inFullscreen = !!document.fullscreenElement;
    if (isPortrait()) {
      rotateGate.classList.add('visible');
      enterGate.classList.remove('visible');
    } else if (!inFullscreen) {
      rotateGate.classList.remove('visible');
      enterGate.classList.add('visible');
    } else {
      rotateGate.classList.remove('visible');
      enterGate.classList.remove('visible');
    }
  }

  async function enterVrFlow() {
    if (window.AuraSpeech && window.AuraSpeech.unlock) {
      window.AuraSpeech.unlock();
    }
    // iOS 13+ gates DeviceOrientation/DeviceMotion behind an explicit,
    // must-be-from-a-tap permission request. Android doesn't need this,
    // but the call is harmless (just absent) there.
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        await DeviceOrientationEvent.requestPermission();
      }
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        await DeviceMotionEvent.requestPermission();
      }
    } catch (e) {
      console.warn('[mobile-vr-gate] motion permission request failed/denied:', e);
    }

    try {
      await document.documentElement.requestFullscreen();
    } catch (e) {
      console.warn('[mobile-vr-gate] fullscreen request failed:', e);
    }

    try {
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock('landscape');
      }
    } catch (e) {
      // Not supported / not allowed outside an installed PWA on some
      // browsers — fine, the rotate-gate already got them here manually.
    }

    const sceneEl = document.querySelector('a-scene');
    if (sceneEl && sceneEl.enterVR) {
      sceneEl.enterVR();
    }

    refreshGates();
  }

  enterBtn.addEventListener('click', enterVrFlow);
  window.addEventListener('resize', refreshGates);
  window.addEventListener('orientationchange', refreshGates);
  document.addEventListener('fullscreenchange', refreshGates);

  refreshGates();
})();
