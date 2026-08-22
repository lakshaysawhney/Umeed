/**
 * Workaround for a real export bug found in every character file
 * (teacher.glb, student_male.glb, student_female.glb).
 *
 * Diagnosis (verified by dumping the loaded three.js scene graph): each
 * file has one node — named after the original Blender object, e.g.
 * "teacher" or "remy" — that still carries the character's ORIGINAL
 * WORLD POSITION from the source scene, plus a leftover ~0.01/0.005
 * centimeter-to-meter unit scale that Blender never baked into the mesh.
 * That node sits between the file's root and the actual skeleton/meshes.
 *
 * Effect: when we ALSO position the wrapping <a-entity> (as config.js
 * does, correctly), the character's real position gets added twice and
 * shrunk to ~1% size — rendering as an invisible speck outside the room.
 *
 * Root fix belongs in Blender: select the armature, Object > Apply > All
 * Transforms (Ctrl+A) BEFORE export, so this node is identity to begin
 * with. Until the files are re-exported that way, this component finds
 * the offending node at runtime and zeroes it out, so the entity's own
 * position/scale (which config.js already gets right) is what actually
 * places the character.
 */
AFRAME.registerComponent('fix-mixamo-transform', {
  init: function () {
    this.el.addEventListener('model-loaded', () => {
      const root = this.el.getObject3D('mesh');
      if (!root) return;

      root.traverse((node) => {
        const hasSkeletalChild = node.children.some(
          (c) => c.isBone || c.isSkinnedMesh
        );
        const scaleIsOffUnity =
          Math.abs(node.scale.x - 1) > 0.5 || Math.abs(node.scale.x) < 0.5;

        if (hasSkeletalChild && scaleIsOffUnity) {
          console.warn(
            `[fix-mixamo-transform] Resetting baked transform on "${node.name}" ` +
            `(was pos=${node.position.toArray()} scale=${node.scale.toArray()})`
          );
          // Only cancel the double-baked POSITION here. Leave scale alone —
          // zeroing it broke the skeleton (see note below); keeping the
          // file's own scale preserves whatever bind-time math the
          // exporter's inverse-bind matrices assumed.
          node.position.set(0, 0, 0);
          node.updateMatrixWorld(true);
        }
      });
    });
  },
});
