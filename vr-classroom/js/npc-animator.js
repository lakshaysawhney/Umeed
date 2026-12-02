/**
 * Procedural Mixamo upper-body bone animator.
 * Uses `tock()` so offsets are applied AFTER `animation-mixer.tick()`
 * and are never overwritten by the baked idle clip.
 *
 * States:
 *   idle | lookAtUser | speak | nod | wave | raiseHand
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
    this.phaseSeed = Math.random() * 6.28;
    this._userPos = new THREE.Vector3();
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

  tock: function (time, delta) {
    const dt = Math.min(0.05, (delta || 16) / 1000);
    const t = time * 0.001 + this.phaseSeed;
    const now = performance.now();
    if (this.stateUntil && now > this.stateUntil) {
      this.state = 'idle';
      this.stateUntil = 0;
    }

    let targetYaw = 0;
    let targetPitch = Math.sin(t * 1.1) * 0.03; // gentle idle head breathing
    let targetSpine = Math.sin(t * 1.4) * 0.025; // subtle breathing torso sway
    let targetRArm = 0;
    let targetRFore = 0;
    let targetLArm = 0;
    let targetLFore = 0;

    if (
      this.state === 'lookAtUser' ||
      this.state === 'speak' ||
      this.state === 'wave' ||
      this.state === 'nod'
    ) {
      const rig = document.querySelector('#user-rig');
      if (rig && rig.object3D && this.bones.Head) {
        rig.object3D.getWorldPosition(this._userPos);
        this.el.object3D.getWorldPosition(this._selfPos);
        this.el.object3D.getWorldQuaternion(this._selfQuat);
        this._invQuat.copy(this._selfQuat).invert();

        this._dir.subVectors(this._userPos, this._selfPos).applyQuaternion(this._invQuat);
        const rawYaw = Math.atan2(this._dir.x, this._dir.z);
        targetYaw = THREE.MathUtils.clamp(rawYaw, -0.65, 0.65);
      }
    }

    if (this.state === 'speak') {
      // Natural conversational upper-body gestures + head nods
      targetPitch = Math.sin(t * 3.8) * 0.09 + 0.04;
      targetYaw += Math.sin(t * 1.7) * 0.08;
      targetSpine = 0.05 + Math.sin(t * 2.1) * 0.035;
      targetRArm = -0.22 + Math.sin(t * 2.4) * 0.14;
      targetRFore = -0.35 + Math.cos(t * 2.4) * 0.18;
      targetLArm = 0.15 + Math.cos(t * 1.9) * 0.08;
      targetLFore = 0.22 + Math.sin(t * 1.9) * 0.10;
    } else if (this.state === 'nod') {
      targetPitch = Math.sin(t * 6.5) * 0.22;
      targetSpine = Math.sin(t * 6.5) * 0.05;
    } else if (this.state === 'wave') {
      targetRArm = -1.35;
      targetRFore = Math.sin(t * 6.0) * 0.35;
      targetSpine = 0.04;
    } else if (this.state === 'raiseHand') {
      targetRArm = -1.65;
      targetRFore = -0.15;
    }

    const alpha = 1 - Math.exp(-6 * dt);
    this.headYaw = THREE.MathUtils.lerp(this.headYaw, targetYaw, alpha);
    this.headPitch = THREE.MathUtils.lerp(this.headPitch, targetPitch, alpha);
    this.spinePitch = THREE.MathUtils.lerp(this.spinePitch, targetSpine, alpha);
    this.rArmRaise = THREE.MathUtils.lerp(this.rArmRaise, targetRArm, alpha);
    this.rForeArm = THREE.MathUtils.lerp(this.rForeArm, targetRFore, alpha);
    this.lArmRaise = THREE.MathUtils.lerp(this.lArmRaise, targetLArm, alpha);
    this.lForeArm = THREE.MathUtils.lerp(this.lForeArm, targetLFore, alpha);

    if (this.bones.Spine2) this.bones.Spine2.rotation.x += this.spinePitch;
    if (this.bones.Spine1) this.bones.Spine1.rotation.x += this.spinePitch * 0.5;
    if (this.bones.Head) {
      this.bones.Head.rotation.y += this.headYaw * 0.7;
      this.bones.Head.rotation.x += this.headPitch;
    }
    if (this.bones.Neck) {
      this.bones.Neck.rotation.y += this.headYaw * 0.3;
    }
    if (this.bones.RightArm) this.bones.RightArm.rotation.z += this.rArmRaise;
    if (this.bones.RightForeArm) this.bones.RightForeArm.rotation.z += this.rForeArm;
    if (this.bones.LeftArm) this.bones.LeftArm.rotation.z += this.lArmRaise;
    if (this.bones.LeftForeArm) this.bones.LeftForeArm.rotation.z += this.lForeArm;
  },
});
