/**
 * Bootstraps the Barbershop VR scene:
 *  - Places user at Entrance, Barber in aisle, and calm Peer Customer on Waiting_Sofa
 *  - Configures gaze fuse duration, desktop `R` recenter, and Cardboard stereo hint hiding
 *  - Hands control to AuraControls and AuraBarberScenario
 */
(function () {
  function placeEntities() {
    const cfg = window.AURA_BARBER_CONFIG;

    const rig = document.querySelector('#user-rig');
    const ent = cfg.stations.entrance;
    rig.setAttribute('position', `${ent.pos.x} ${ent.pos.y} ${ent.pos.z}`);
    rig.setAttribute('rotation', `0 ${ent.yaw} 0`);

    const cursor = document.querySelector('#gaze-cursor');
    cursor.setAttribute('cursor', `fuse: true; fuseTimeout: ${cfg.gazeFuseMs}`);

    const barber = document.querySelector('#barber');
    const bPos = cfg.barber.entranceGreet;
    barber.setAttribute('position', `${bPos.x} ${bPos.y} ${bPos.z}`);
    barber.setAttribute('rotation', `0 ${bPos.yaw} 0`);

    const peerWrap = document.querySelector('#peer-customer-wrapper');
    peerWrap.setAttribute('position', cfg.peerCustomer.pos);
    peerWrap.setAttribute('rotation', cfg.peerCustomer.rot);

    const mirror = document.querySelector('#mirror-ui-screen');
    if (mirror && cfg.mirror) {
      mirror.setAttribute('position', cfg.mirror.pos);
      mirror.setAttribute('rotation', cfg.mirror.rot);
      mirror.setAttribute('width', String(cfg.mirror.width));
      mirror.setAttribute('height', String(cfg.mirror.height));
    }
  }

  function setupRecenter() {
    const camera = document.querySelector('#user-rig a-camera');
    window.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() !== 'r') return;
      const controls = camera.getAttribute('look-controls');
      camera.removeAttribute('look-controls');
      camera.setAttribute('look-controls', controls);
    });
  }

  function setupStereoHintHiding(scene) {
    const vrHint = document.querySelector('#vr-hint');
    const pcHint = document.querySelector('#pc-hint');
    scene.addEventListener('enter-vr', () => {
      if (vrHint) vrHint.style.display = 'none';
      if (pcHint) pcHint.style.display = 'none';
    });
    scene.addEventListener('exit-vr', () => {
      if (vrHint) vrHint.style.display = '';
      if (pcHint) pcHint.style.display = '';
    });
  }

  const scene = document.querySelector('a-scene');
  const start = () => {
    placeEntities();
    setupRecenter();
    setupStereoHintHiding(scene);
    window.AuraControls.init();
    window.AuraBarberScenario.run();
  };

  if (scene.hasLoaded) start();
  else scene.addEventListener('loaded', start);
})();
