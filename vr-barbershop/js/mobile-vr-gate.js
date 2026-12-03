/**
 * Mobile entry flow: rotate-to-landscape -> tap-to-enter-VR -> fullscreen +
 * stereo split + head tracking + audio unlock. Desktop is untouched.
 */
(function () {
  function isMobileLike() {
    return (
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.maxTouchPoints > 0 && /Mobi/i.test(navigator.userAgent))
    );
  }

  if (!isMobileLike()) return;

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
    if (window.AuraBarberAudio && window.AuraBarberAudio.unlock) {
      window.AuraBarberAudio.unlock();
    }

    try {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        await DeviceOrientationEvent.requestPermission();
      }
      if (
        typeof DeviceMotionEvent !== 'undefined' &&
        typeof DeviceMotionEvent.requestPermission === 'function'
      ) {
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
    } catch {}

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
