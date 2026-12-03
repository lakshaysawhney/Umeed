/**
 * AuraVR Barbershop — Scene configuration & URL parameter parsing.
 * Coordinates derived directly from REF_* and furniture nodes in
 * models/umeed_barbershop_static.glb (Y-up glTF space).
 */
(function () {
  const qs = new URLSearchParams(window.location.search);

  const rawFuse = parseInt(qs.get('fuse'), 10);
  const gazeFuseMs = Number.isFinite(rawFuse) && rawFuse >= 600 ? rawFuse : 1800;

  const params = {
    child: (qs.get('child') || 'Aarav').trim() || 'Aarav',
    lang: (qs.get('lang') || 'hinglish').toLowerCase().trim(),
    sound: qs.get('sound') !== 'false',
    returnUrl: qs.get('returnUrl') || '',
  };

  window.AURA_BARBER_CONFIG = {
    params,
    gazeFuseMs,

    // Verified REF_* stations in umeed_barbershop_static.glb
    stations: {
      entrance:  { pos: { x: -0.48, y: 1.465, z: 2.363 }, yaw: 0 },
      waiting:   { pos: { x: -2.35, y: 1.06,  z: 0.54  }, yaw: -90 },
      chair1:    { pos: { x: -1.74, y: 1.274, z: -0.854 }, yaw: 0 },
      reception: { pos: { x: 1.29,  y: 1.40,  z: 1.46  }, yaw: -90 },
    },

    // Barber standing & walking positions (facing +Z in local space)
    barber: {
      entranceGreet: { x: -0.95, y: 0, z: 0.65, yaw: 15 },
      chairSide:     { x: -1.08, y: 0, z: -1.20, yaw: -25 },
      chairWork:     { x: -1.16, y: 0, z: -0.92, yaw: -80 },
      receptionDesk: { x: 2.75,  y: 0, z: 1.46, yaw: -90 },
    },

    peerCustomer: {
      id: 'kabir',
      name: 'Kabir',
      voiceRole: 'peer_male',
      pos: '0.07 0.42 -0.86',
      rot: '0 180 0',
    },

    mirror: {
      pos: '-1.74 1.745 -2.368',
      rot: '0 0 0',
      width: 1.12,
      height: 1.22,
    },

    // Named nodes inside umeed_barbershop_static.glb
    toolNodes: {
      cape: 'Folded_Barber_Cape_01',
      spray: 'Trigger_Spray_Bottle_01',
      clipper: 'Electric_Clipper_01',
      trimmer: 'Detail_Trimmer_01',
      shears: 'Hair_Shears_01',
      comb: 'Cutting_Comb_01',
    },

    // Total active chair haircut timer (seconds) across Acts 2..5
    haircutTimerTotalSec: 360,
  };
})();
