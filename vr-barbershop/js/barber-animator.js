/**
 * Procedural UE5 Mannequin bone animator + waypoint locomotion for
 * `umeed_barber.glb` (standing) and `umeed_customer.glb` (seated).
 *
 * Neither GLB has baked animation clips (`Animations: []`), so this component
 * snapshots every bone's initial rest Quaternion on `model-loaded` and
 * composes smooth delta rotations each `tick()` without accumulation drift.
 *
 * Barber states:
 *   idle | lookAtUser | lookAtMirror | speak | nod | wave | offerCape |
 *   pointMirror | spray | trim | scissor | walk
 *
 * Seated peer states:
 *   seatedIdle | wave | nod | speak | celebrate
 */
AFRAME.registerComponent('barber-animator', {
  schema: {
    mode: { type: 'string', default: 'standing' }, // standing | seated
  },

  init: function () {
    this.bones = {};
    this.baseQuats = {};
    this.state = this.data.mode === 'seated' ? 'seatedIdle' : 'idle';
    this.stateUntil = 0;
    this.phaseSeed = Math.random() * Math.PI * 2;

    this.cur = {
      headYaw: 0,
      headPitch: 0,
      spinePitch: 0,
      spineYaw: 0,
      rArmX: 0,
      rArmZ: 0,
      rForeX: 0,
      lArmX: 0,
      lArmZ: 0,
      lForeX: 0,
      lThigh: 0,
      rThigh: 0,
      lCalf: 0,
      rCalf: 0,
    };

    this.waypoints = [];
    this.walkDoneCb = null;
    this.walkSpeed = 1.1;

    this._userPos = new THREE.Vector3();
    this._mirrorPos = new THREE.Vector3(-1.74, 1.745, -2.37);
    this._selfPos = new THREE.Vector3();
    this._selfQuat = new THREE.Quaternion();
    this._invQuat = new THREE.Quaternion();
    this._dir = new THREE.Vector3();
    this._tmpEuler = new THREE.Euler(0, 0, 0, 'XYZ');
    this._tmpQuat = new THREE.Quaternion();

    this.el.addEventListener('model-loaded', () => {
      const root = this.el.getObject3D('mesh');
      if (!root) return;
      const wanted = [
        'pelvis',
        'spine_01',
        'spine_02',
        'spine_03',
        'clavicle_l',
        'upperarm_l',
        'lowerarm_l',
        'hand_l',
        'clavicle_r',
        'upperarm_r',
        'lowerarm_r',
        'hand_r',
        'neck_01',
        'head',
        'thigh_l',
        'calf_l',
        'foot_l',
        'thigh_r',
        'calf_r',
        'foot_r',
      ];
      root.traverse((node) => {
        if (!node.isBone) return;
        if (wanted.includes(node.name)) {
          this.bones[node.name] = node;
          this.baseQuats[node.name] = node.quaternion.clone();
        }
      });
    });
  },

  setAction: function (action, durationMs) {
    const fallback = this.data.mode === 'seated' ? 'seatedIdle' : 'idle';
    this.state = action || fallback;
    this.stateUntil = durationMs ? performance.now() + durationMs : 0;
  },

  walkTo: function (waypoints, onArrive) {
    this.waypoints = (waypoints || []).map((w) => ({
      x: w.x,
      y: w.y || 0,
      z: w.z,
      yaw: typeof w.yaw === 'number' ? w.yaw : null,
    }));
    this.walkDoneCb = onArrive || null;
    this.state = 'walk';
    this.stateUntil = 0;
  },

  _computeHeadYawTo: function (targetVec) {
    this.el.object3D.getWorldPosition(this._selfPos);
    this.el.object3D.getWorldQuaternion(this._selfQuat);
    this._invQuat.copy(this._selfQuat).invert();
    this._dir.subVectors(targetVec, this._selfPos).applyQuaternion(this._invQuat);
    return THREE.MathUtils.clamp(Math.atan2(this._dir.x, this._dir.z), -0.7, 0.7);
  },

  _applyOffset: function (boneName, rx, ry, rz) {
    const bone = this.bones[boneName];
    const base = this.baseQuats[boneName];
    if (!bone || !base) return;
    this._tmpEuler.set(rx, ry, rz, 'XYZ');
    this._tmpQuat.setFromEuler(this._tmpEuler);
    bone.quaternion.copy(base).multiply(this._tmpQuat);
  },

  tick: function (time, delta) {
    const dt = Math.min(0.05, (delta || 16) / 1000);
    const t = time * 0.001 + this.phaseSeed;
    const now = performance.now();
    const fallback = this.data.mode === 'seated' ? 'seatedIdle' : 'idle';

    if (this.state !== 'walk' && this.stateUntil && now > this.stateUntil) {
      this.state = fallback;
      this.stateUntil = 0;
    }

    // Gentle continuous breathing & subtle natural life
    let tgt = {
      headYaw: Math.sin(t * 0.65) * 0.09,
      headPitch: Math.sin(t * 1.1) * 0.04,
      spinePitch: Math.sin(t * 1.4) * 0.035,
      spineYaw: Math.sin(t * 0.5) * 0.03,
      rArmX: Math.sin(t * 1.2) * 0.03,
      rArmZ: 0,
      rForeX: 0,
      lArmX: -Math.sin(t * 1.2) * 0.03,
      lArmZ: 0,
      lForeX: 0,
      lThigh: 0,
      rThigh: 0,
      lCalf: 0,
      rCalf: 0,
    };

    if (this.state === 'walk' && this.waypoints.length > 0) {
      const wp = this.waypoints[0];
      const pos = this.el.object3D.position;
      const dx = wp.x - pos.x;
      const dz = wp.z - pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.05) {
        pos.x = wp.x;
        pos.z = wp.z;
        if (wp.yaw !== null) {
          this.el.object3D.rotation.y = THREE.MathUtils.degToRad(wp.yaw);
        }
        this.waypoints.shift();
        if (this.waypoints.length === 0) {
          this.state = 'lookAtUser';
          const cb = this.walkDoneCb;
          this.walkDoneCb = null;
          if (cb) cb();
        }
      } else {
        const step = Math.min(dist, this.walkSpeed * dt);
        pos.x += (dx / dist) * step;
        pos.z += (dz / dist) * step;

        const desiredYaw = Math.atan2(dx, dz);
        const curYaw = this.el.object3D.rotation.y;
        let diff = desiredYaw - curYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.el.object3D.rotation.y += diff * Math.min(1, 7 * dt);

        const stride = Math.sin(t * 6.0);
        tgt.lThigh = stride * 0.36;
        tgt.rThigh = -stride * 0.36;
        tgt.lCalf = Math.max(0, -stride) * 0.42;
        tgt.rCalf = Math.max(0, stride) * 0.42;
        tgt.rArmX = -stride * 0.25;
        tgt.lArmX = stride * 0.25;
        tgt.spinePitch = 0.05;
      }
    } else if (this.state === 'lookAtMirror') {
      tgt.headYaw = this._computeHeadYawTo(this._mirrorPos);
    } else if (this.state !== 'idle' && this.state !== 'seatedIdle') {
      const rig = document.querySelector('#user-rig');
      if (rig && rig.object3D) {
        rig.object3D.getWorldPosition(this._userPos);
        if (this.data.mode !== 'seated') {
          // Gently turn body toward user so barber never speaks over his shoulder
          const pos = this.el.object3D.position;
          const desiredYaw = Math.atan2(this._userPos.x - pos.x, this._userPos.z - pos.z);
          const curYaw = this.el.object3D.rotation.y;
          let diff = desiredYaw - curYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.el.object3D.rotation.y += diff * Math.min(1, 3.5 * dt);
        }
        tgt.headYaw = this._computeHeadYawTo(this._userPos);
      }
    } else if (this.data.mode === 'seated') {
      // Seated peer glances occasionally between child and mirror
      tgt.headYaw = Math.sin(t * 0.45) * 0.22;
      tgt.rForeX = Math.sin(t * 0.9) * 0.05;
    }

    if (this.state === 'speak') {
      tgt.headPitch = Math.sin(t * 4.0) * 0.12 + 0.03;
      tgt.headYaw += Math.sin(t * 1.8) * 0.10;
      tgt.spinePitch = 0.05 + Math.sin(t * 2.2) * 0.04;
      // Positive X raises UE5 arms/forearms forward in front of chest
      tgt.rArmX = 0.32 + Math.sin(t * 2.6) * 0.14;
      tgt.rArmZ = -0.14;
      tgt.rForeX = 0.65 + Math.cos(t * 2.8) * 0.20;
      tgt.lArmX = 0.26 + Math.cos(t * 2.1) * 0.12;
      tgt.lArmZ = 0.14;
      tgt.lForeX = 0.55 + Math.sin(t * 2.1) * 0.16;
    } else if (this.state === 'nod') {
      tgt.headPitch = Math.sin(t * 6.5) * 0.28;
      tgt.spinePitch = Math.sin(t * 6.5) * 0.07;
    } else if (this.state === 'wave') {
      tgt.rArmX = 0.85;
      tgt.rArmZ = -0.75;
      tgt.rForeX = 0.95 + Math.sin(t * 6.0) * 0.35;
      tgt.spinePitch = 0.04;
    } else if (this.state === 'offerCape') {
      tgt.spinePitch = 0.08;
      tgt.rArmX = 0.65;
      tgt.rArmZ = -0.18;
      tgt.rForeX = 0.45;
      tgt.lArmX = 0.65;
      tgt.lArmZ = 0.18;
      tgt.lForeX = 0.45;
    } else if (this.state === 'pointMirror') {
      tgt.headYaw = this._computeHeadYawTo(this._mirrorPos);
      tgt.rArmX = 0.65;
      tgt.rArmZ = -0.25;
      tgt.rForeX = 0.25;
    } else if (this.state === 'spray') {
      tgt.spinePitch = 0.06;
      tgt.rArmX = 0.72;
      tgt.rArmZ = -0.16;
      tgt.rForeX = 0.65 + Math.sin(t * 8.0) * 0.14;
      tgt.lArmX = 0.25;
      tgt.lForeX = 0.40;
    } else if (this.state === 'trim') {
      tgt.spinePitch = 0.07;
      tgt.rArmX = 0.70 + Math.sin(t * 2.4) * 0.10;
      tgt.rArmZ = -0.20 + Math.cos(t * 2.0) * 0.08;
      tgt.rForeX = 0.72;
      tgt.lArmX = 0.40;
      tgt.lForeX = 0.45;
    } else if (this.state === 'scissor') {
      tgt.spinePitch = 0.06;
      tgt.rArmX = 0.68;
      tgt.rArmZ = -0.18;
      tgt.rForeX = 0.68 + Math.sin(t * 7.5) * 0.16;
      tgt.lArmX = 0.45;
      tgt.lForeX = 0.50;
    } else if (this.state === 'celebrate') {
      tgt.rArmX = 0.78;
      tgt.rArmZ = -0.55;
      tgt.rForeX = 0.80 + Math.sin(t * 5.5) * 0.22;
      tgt.lArmX = 0.78;
      tgt.lArmZ = 0.55;
      tgt.lForeX = 0.80 + Math.sin(t * 5.5) * 0.22;
    }

    const alpha = 1 - Math.exp(-7 * dt);
    Object.keys(this.cur).forEach((k) => {
      this.cur[k] = THREE.MathUtils.lerp(this.cur[k], tgt[k], alpha);
    });

    this._applyOffset('spine_01', this.cur.spinePitch * 0.35, this.cur.spineYaw * 0.4, 0);
    this._applyOffset('spine_02', this.cur.spinePitch * 0.40, this.cur.spineYaw * 0.4, 0);
    this._applyOffset('spine_03', this.cur.spinePitch * 0.35, this.cur.spineYaw * 0.2, 0);
    this._applyOffset('neck_01', this.cur.headPitch * 0.35, this.cur.headYaw * 0.35, 0);
    this._applyOffset('head', this.cur.headPitch * 0.65, this.cur.headYaw * 0.65, 0);

    this._applyOffset('upperarm_r', this.cur.rArmX, 0, this.cur.rArmZ);
    this._applyOffset('lowerarm_r', this.cur.rForeX, 0, 0);
    this._applyOffset('upperarm_l', this.cur.lArmX, 0, this.cur.lArmZ);
    this._applyOffset('lowerarm_l', this.cur.lForeX, 0, 0);

    if (this.data.mode !== 'seated') {
      this._applyOffset('thigh_l', this.cur.lThigh, 0, 0);
      this._applyOffset('thigh_r', this.cur.rThigh, 0, 0);
      this._applyOffset('calf_l', this.cur.lCalf, 0, 0);
      this._applyOffset('calf_r', this.cur.rCalf, 0, 0);
    }
  },
});
