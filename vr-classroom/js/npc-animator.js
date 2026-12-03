/**
 * Procedural Mixamo bone animator + waypoint locomotion.
 * Uses `tock()` so bone offsets apply AFTER `animation-mixer.tick()`.
 *
 * States:
 *   idle | lookAtUser | lookAtBoard | speak | nod | wave | raiseHand | inspectDesk | walk
 */
AFRAME.registerComponent('npc-animator', {
  schema: {
    prefix: { type: 'string', default: 'mixamorig:' },
  },

  init: function () {
    this.bones = {};
    this.state = 'idle';
    this.stateUntil = 0;
    this.headYaw = 0;
    this.headPitch = 0;
    this.spinePitch = 0;
    this.rArmRaise = 0;
    this.rForeArm = 0;
    this.lArmRaise = 0;
    this.lForeArm = 0;
    this.lLeg = 0;
    this.rLeg = 0;
    this.lKnee = 0;
    this.rKnee = 0;
    this.phaseSeed = Math.random() * 6.28;

    this.waypoints = [];
    this.walkDoneCb = null;
    this.walkSpeed = 1.15;

    this._userPos = new THREE.Vector3();
    this._boardPos = new THREE.Vector3(0.16, 1.65, 4.56);
    this._selfPos = new THREE.Vector3();
    this._selfQuat = new THREE.Quaternion();
    this._invQuat = new THREE.Quaternion();
    this._dir = new THREE.Vector3();

    this.el.addEventListener('model-loaded', () => {
      const root = this.el.getObject3D('mesh');
      if (!root) return;
      const p = this.data.prefix;
      const names = [
        'Head',
        'Neck',
        'Spine1',
        'Spine2',
        'RightArm',
        'RightForeArm',
        'LeftArm',
        'LeftForeArm',
        'LeftUpLeg',
        'LeftLeg',
        'RightUpLeg',
        'RightLeg',
      ];
      root.traverse((node) => {
        if (!node.isBone) return;
        names.forEach((n) => {
          if (node.name === `${p}${n}` || node.name.endsWith(`:${n}`)) {
            this.bones[n] = node;
          }
        });
      });
    });
  },

  setAction: function (action, durationMs) {
    this.state = action || 'idle';
    this.stateUntil = durationMs ? performance.now() + durationMs : 0;
  },

  walkTo: function (waypoints, onArrive) {
    this.waypoints = (waypoints || []).map((w) => ({ x: w.x, y: w.y || 0, z: w.z }));
    this.walkDoneCb = onArrive || null;
    this.state = 'walk';
    this.stateUntil = 0;
  },

  _computeHeadYawTo: function (targetVec) {
    if (!this.bones.Head) return 0;
    this.el.object3D.getWorldPosition(this._selfPos);
    this.el.object3D.getWorldQuaternion(this._selfQuat);
    this._invQuat.copy(this._selfQuat).invert();
    this._dir.subVectors(targetVec, this._selfPos).applyQuaternion(this._invQuat);
    return THREE.MathUtils.clamp(Math.atan2(this._dir.x, this._dir.z), -0.75, 0.75);
  },

  tock: function (time, delta) {
    const dt = Math.min(0.05, (delta || 16) / 1000);
    const t = time * 0.001 + this.phaseSeed;
    const now = performance.now();

    if (this.state !== 'walk' && this.stateUntil && now > this.stateUntil) {
      this.state = 'idle';
      this.stateUntil = 0;
    }

    let targetYaw = Math.sin(t * 0.7) * 0.08;
    let targetPitch = Math.sin(t * 1.3) * 0.06;
    let targetSpine = Math.sin(t * 1.5) * 0.05;
    let targetRArm = 0;
    let targetRFore = 0;
    let targetLArm = 0;
    let targetLFore = 0;
    let targetLLeg = 0;
    let targetRLeg = 0;
    let targetLKnee = 0;
    let targetRKnee = 0;

    if (this.state === 'walk') {
      if (this.waypoints.length > 0) {
        const wp = this.waypoints[0];
        const pos = this.el.object3D.position;
        const dx = wp.x - pos.x;
        const dz = wp.z - pos.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.06) {
          pos.x = wp.x;
          pos.z = wp.z;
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

          // Smoothly rotate entity toward walking direction
          const desiredYaw = Math.atan2(dx, dz);
          const curYaw = this.el.object3D.rotation.y;
          let diff = desiredYaw - curYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.el.object3D.rotation.y += diff * Math.min(1, 7 * dt);

          // Synchronized Mixamo stride & counter-arm swing
          const stride = Math.sin(t * 6.2);
          targetLLeg = stride * 0.42;
          targetRLeg = -stride * 0.42;
          targetLKnee = Math.max(0, -stride) * 0.45;
          targetRKnee = Math.max(0, stride) * 0.45;
          targetRArm = -0.1 + stride * 0.28;
          targetLArm = 0.1 + stride * 0.28;
          targetSpine = 0.05;
        }
      }
    } else if (
      this.state === 'lookAtUser' ||
      this.state === 'speak' ||
      this.state === 'wave' ||
      this.state === 'nod' ||
      this.state === 'inspectDesk'
    ) {
      const rig = document.querySelector('#user-rig');
      if (rig && rig.object3D) {
        rig.object3D.getWorldPosition(this._userPos);
        targetYaw = this._computeHeadYawTo(this._userPos);
      }
    } else if (this.state === 'lookAtBoard') {
      targetYaw = this._computeHeadYawTo(this._boardPos);
    }

    if (this.state === 'speak') {
      targetPitch = Math.sin(t * 4.2) * 0.16 + 0.05;
      targetYaw += Math.sin(t * 2.0) * 0.14;
      targetSpine = 0.10 + Math.sin(t * 2.4) * 0.06;
      targetRArm = -0.55 + Math.sin(t * 2.8) * 0.28;
      targetRFore = -0.65 + Math.cos(t * 2.8) * 0.30;
      targetLArm = 0.40 + Math.cos(t * 2.2) * 0.20;
      targetLFore = 0.45 + Math.sin(t * 2.2) * 0.22;
    } else if (this.state === 'nod') {
      targetPitch = Math.sin(t * 7.0) * 0.35;
      targetSpine = Math.sin(t * 7.0) * 0.10;
    } else if (this.state === 'wave') {
      targetRArm = -1.75;
      targetRFore = Math.sin(t * 6.5) * 0.55;
      targetSpine = 0.08;
    } else if (this.state === 'raiseHand') {
      targetRArm = -2.10;
      targetRFore = -0.20;
      targetSpine = 0.06;
    } else if (this.state === 'inspectDesk') {
      targetSpine = 0.32;
      targetPitch = 0.38;
      targetRArm = -0.50;
      targetRFore = -0.60;
    }

    const alpha = 1 - Math.exp(-7 * dt);
    this.headYaw = THREE.MathUtils.lerp(this.headYaw, targetYaw, alpha);
    this.headPitch = THREE.MathUtils.lerp(this.headPitch, targetPitch, alpha);
    this.spinePitch = THREE.MathUtils.lerp(this.spinePitch, targetSpine, alpha);
    this.rArmRaise = THREE.MathUtils.lerp(this.rArmRaise, targetRArm, alpha);
    this.rForeArm = THREE.MathUtils.lerp(this.rForeArm, targetRFore, alpha);
    this.lArmRaise = THREE.MathUtils.lerp(this.lArmRaise, targetLArm, alpha);
    this.lForeArm = THREE.MathUtils.lerp(this.lForeArm, targetLFore, alpha);
    this.lLeg = THREE.MathUtils.lerp(this.lLeg, targetLLeg, alpha);
    this.rLeg = THREE.MathUtils.lerp(this.rLeg, targetRLeg, alpha);
    this.lKnee = THREE.MathUtils.lerp(this.lKnee, targetLKnee, alpha);
    this.rKnee = THREE.MathUtils.lerp(this.rKnee, targetRKnee, alpha);

    if (this.bones.Spine2) this.bones.Spine2.rotation.x += this.spinePitch;
    if (this.bones.Spine1) this.bones.Spine1.rotation.x += this.spinePitch * 0.5;
    if (this.bones.Head) {
      this.bones.Head.rotation.y += this.headYaw * 0.7;
      this.bones.Head.rotation.x += this.headPitch;
    }
    if (this.bones.Neck) this.bones.Neck.rotation.y += this.headYaw * 0.3;
    if (this.bones.RightArm) this.bones.RightArm.rotation.z += this.rArmRaise;
    if (this.bones.RightForeArm) this.bones.RightForeArm.rotation.z += this.rForeArm;
    if (this.bones.LeftArm) this.bones.LeftArm.rotation.z += this.lArmRaise;
    if (this.bones.LeftForeArm) this.bones.LeftForeArm.rotation.z += this.lForeArm;
    if (this.bones.LeftUpLeg) this.bones.LeftUpLeg.rotation.x += this.lLeg;
    if (this.bones.RightUpLeg) this.bones.RightUpLeg.rotation.x += this.rLeg;
    if (this.bones.LeftLeg) this.bones.LeftLeg.rotation.x += this.lKnee;
    if (this.bones.RightLeg) this.bones.RightLeg.rotation.x += this.rKnee;
  },
});
