/**
 * AuraVR Classroom — Scene configuration & URL parameter parsing.
 *
 * Blender Z-up -> A-Frame Y-up positions:
 *   aframe.x =  blender.x
 *   aframe.y =  blender.z
 *   aframe.z = -blender.y
 */
(function () {
  const qs = new URLSearchParams(window.location.search);
  const locales = window.AURA_LOCALES;

  const rawFuse = parseInt(qs.get('fuse'), 10);
  const gazeFuseMs = Number.isFinite(rawFuse) && rawFuse >= 600 ? rawFuse : 1800;

  const params = {
    child: (qs.get('child') || 'Aarav').trim() || 'Aarav',
    lang: (qs.get('lang') || 'hinglish').toLowerCase().trim(),
    sound: qs.get('sound') !== 'false',
    returnUrl: qs.get('returnUrl') || '',
  };

  const peerPositions = {
    bryce:  { pos: '-2.90 0 -0.39', model: '#student-male'   },
    liz:    { pos: '-0.96 0 -0.35', model: '#student-female' },
    leo:    { pos: '2.96 0 -0.43',  model: '#student-male'   },
    megan:  { pos: '-2.91 0 1.06',  model: '#student-female' },
    remy:   { pos: '-0.94 0 1.14',  model: '#student-male'   },
    sophie: { pos: '1.00 0 1.14',   model: '#student-female' },
  };

  const peers = (locales ? locales.PEERS : Object.keys(peerPositions).map((id) => ({ id, name: id, role: 'peer_male' }))).map(
    (p) => ({
      id: p.id,
      name: p.name,
      voiceRole: p.role,
      pos: peerPositions[p.id].pos,
      model: peerPositions[p.id].model,
    })
  );

  window.AURA_CONFIG = {
    params,
    eyeHeight: 1.15,
    userSeat: { x: 2.9, y: 1.15, z: 1.1 },
    userSeatYaw: 128,

    teacher: {
      pos: '-0.95 0 3.63',
      rot: '0 0 0',
    },

    // Front chalkboard bounds from classroom_environment.glb (Cube.031)
    blackboard: {
      pos: '0.16 1.65 4.56',
      rot: '0 180 0',
      width: 3.6,
      height: 1.15,
    },

    peers,
    defaultClip: 'Animation',
    gazeFuseMs,
  };
})();
