/**
 * Bootstraps the Classroom VR scene:
 *  - Spawns 6 gaze-interactive peers with procedural Mixamo animation & nameplates
 *  - Places teacher, user seat, blackboard, and stereo-safe desk controls
 *  - Hides 2D HTML hints on enter-vr for clean Google Cardboard stereo view
 */
(function () {
  function spawnPeers() {
    const container = document.querySelector('#peers');
    const seat = window.AURA_CONFIG.userSeat;

    window.AURA_CONFIG.peers.forEach((peer) => {
      const wrapper = document.createElement('a-entity');
      wrapper.setAttribute('position', peer.pos);
      wrapper.setAttribute('data-peer-wrapper', peer.id);

      const charEl = document.createElement('a-entity');
      charEl.setAttribute('id', `peer-${peer.id}`);
      charEl.setAttribute('gltf-model', peer.model);
      charEl.setAttribute('animation-mixer', `clip: ${window.AURA_CONFIG.defaultClip}; loop: repeat`);
      charEl.setAttribute('fix-mixamo-transform', '');
      charEl.setAttribute('npc-animator', 'prefix: mixamorig:');
      charEl.setAttribute('data-peer-id', peer.id);
      wrapper.appendChild(charEl);

      // Generous invisible hitbox for motor-friendly gaze interaction
      const hitbox = document.createElement('a-cylinder');
      hitbox.setAttribute('id', `peer-hit-${peer.id}`);
      hitbox.setAttribute('class', 'gazeable peer-hitbox');
      hitbox.setAttribute('data-peer-id', peer.id);
      hitbox.setAttribute('position', '0 0.9 0');
      hitbox.setAttribute('radius', '0.42');
      hitbox.setAttribute('height', '1.5');
      hitbox.setAttribute('material', 'opacity: 0; transparent: true; depthWrite: false');
      wrapper.appendChild(hitbox);

      // Minimal floating nameplate oriented toward the child's seat (no subtitles)
      const [px, , pz] = peer.pos.split(' ').map(Number);
      const yawRad = Math.atan2(seat.x - px, seat.z - pz);
      const yawDeg = (yawRad * 180) / Math.PI;

      const tag = document.createElement('a-plane');
      tag.setAttribute('id', `peer-tag-${peer.id}`);
      tag.setAttribute('position', '0 1.62 0');
      tag.setAttribute('rotation', `0 ${yawDeg.toFixed(1)} 0`);
      tag.setAttribute('width', '0.42');
      tag.setAttribute('height', '0.14');
      tag.setAttribute('canvas-card', {
        label: peer.name,
        bg: '#0F172A',
        border: '#64748B',
        fontSize: 64,
        widthPx: 256,
        heightPx: 96,
      });
      wrapper.appendChild(tag);

      container.appendChild(wrapper);
    });
  }

  function placeTeacher() {
    const teacher = document.querySelector('#teacher');
    teacher.setAttribute('position', window.AURA_CONFIG.teacher.pos);
    teacher.setAttribute('rotation', window.AURA_CONFIG.teacher.rot);
    teacher.setAttribute('animation-mixer', `clip: ${window.AURA_CONFIG.defaultClip}; loop: repeat`);
  }

  function placeBlackboard() {
    const bb = document.querySelector('#blackboard-screen');
    const cfg = window.AURA_CONFIG.blackboard;
    if (!bb || !cfg) return;
    bb.setAttribute('position', cfg.pos);
    bb.setAttribute('rotation', cfg.rot);
    bb.setAttribute('width', String(cfg.width));
    bb.setAttribute('height', String(cfg.height));
  }

  function placeUser() {
    const rig = document.querySelector('#user-rig');
    const seat = window.AURA_CONFIG.userSeat;
    rig.setAttribute('position', `${seat.x} ${seat.y} ${seat.z}`);
    rig.setAttribute('rotation', `0 ${window.AURA_CONFIG.userSeatYaw} 0`);

    const cursor = document.querySelector('#gaze-cursor');
    cursor.setAttribute('cursor', `fuse: true; fuseTimeout: ${window.AURA_CONFIG.gazeFuseMs}`);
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

  function hideLectureStand() {
    const room = document.querySelector('#classroom-room-entity');
    if (!room) return;
    const hidePodium = () => {
      const root = room.getObject3D('mesh');
      if (!root) return;
      const box = new THREE.Box3();
      root.traverse((node) => {
        if (!node.isMesh) return;
        const name = (node.name || '').toLowerCase();
        if (name.includes('cube.044') || name.includes('cube_044') || name.includes('podium') || name.includes('lectern')) {
          node.visible = false;
          return;
        }
        // Fallback: match the front podium bounding box X:[-0.45,0.55] Z:[3.0,3.9]
        box.setFromObject(node);
        if (box.min.x > -0.6 && box.max.x < 0.7 && box.min.z > 2.9 && box.max.z < 4.0 && box.max.y < 1.8) {
          node.visible = false;
        }
      });
    };
    if (room.getObject3D('mesh')) hidePodium();
    room.addEventListener('model-loaded', hidePodium);
  }

  const scene = document.querySelector('a-scene');
  const start = () => {
    hideLectureStand();
    spawnPeers();
    placeTeacher();
    placeBlackboard();
    placeUser();
    setupRecenter();
    setupStereoHintHiding(scene);
    window.AuraControls.init();
    window.AuraScenario.run();
  };

  if (scene.hasLoaded) start();
  else scene.addEventListener('loaded', start);
})();
