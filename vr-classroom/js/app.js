/**
 * Bootstraps the scene: spawns peer students from config (rather than
 * hand-writing 6 near-identical <a-entity> tags in HTML), then hands off
 * to the scenario state machine once the scene has loaded.
 */
(function () {
  function spawnPeers() {
    const container = document.querySelector('#peers');
    window.AURA_CONFIG.peers.forEach((peer) => {
      const el = document.createElement('a-entity');
      el.setAttribute('gltf-model', peer.model);
      el.setAttribute('position', peer.pos);
      el.setAttribute('animation-mixer', `clip: ${window.AURA_CONFIG.defaultClip}; loop: repeat`);
      el.setAttribute('fix-mixamo-transform', '');
      el.setAttribute('data-peer-id', peer.id);
      container.appendChild(el);
    });
  }

  function placeTeacher() {
    const teacher = document.querySelector('#teacher');
    teacher.setAttribute('position', window.AURA_CONFIG.teacher.pos);
    teacher.setAttribute('rotation', window.AURA_CONFIG.teacher.rot);
  }

  function placeUser() {
    const rig = document.querySelector('#user-rig');
    const seat = window.AURA_CONFIG.userSeat;
    rig.setAttribute('position', `${seat.x} ${seat.y} ${seat.z}`);
    rig.setAttribute('rotation', `0 ${window.AURA_CONFIG.userSeatYaw} 0`);

    const cursor = document.querySelector('#gaze-cursor');
    cursor.setAttribute('cursor', `fuse: true; fuseTimeout: ${window.AURA_CONFIG.gazeFuseMs}`);
  }

  // Desktop-only convenience: mouse-drag look (look-controls) has no
  // built-in "recenter" and it's easy for a tester to drag themselves
  // into looking at the floor/a wall with no way back. Re-initializing
  // the component resets its internal pitch/yaw state cleanly. This has
  // no effect on the actual Cardboard experience (gyro-driven, and
  // physically turning your head is already the "recenter").
  function setupRecenter() {
    const camera = document.querySelector('#user-rig a-camera');
    window.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() !== 'r') return;
      const controls = camera.getAttribute('look-controls');
      camera.removeAttribute('look-controls');
      camera.setAttribute('look-controls', controls);
    });
  }

  const scene = document.querySelector('a-scene');
  const start = () => {
    spawnPeers();
    placeTeacher();
    placeUser();
    setupRecenter();
    AuraScenario.run();
  };

  if (scene.hasLoaded) start();
  else scene.addEventListener('loaded', start);
})();
