/**
 * AuraVR Classroom — Scene configuration
 *
 * All positions below were NOT eyeballed — they were extracted directly from
 * Classroom_With_Character.blend via headless Blender (bpy), then converted
 * from Blender's Z-up world space to glTF/A-Frame's Y-up space using the
 * confirmed conversion (matches the environment glb's own bounds exactly):
 *
 *   aframe.x =  blender.x
 *   aframe.y =  blender.z
 *   aframe.z = -blender.y
 *
 * Room bounds (A-Frame space): X -4.02..4.76, Y -0.30..3.24, Z -4.87..5.17
 *
 * The 6 named characters in the .blend form a 3x2 desk grid facing the
 * teacher. There is no 7th character — the slot mirroring "leo" in the
 * front row (X~2.9) is empty in the source scene, which is why we've used
 * it as the child's seat. Open the .blend and check that spot visually
 * before final layout — this is an inference from the grid pattern, not
 * an explicit "user seat" marker Vansh placed.
 */

window.AURA_CONFIG = {

  // Seated eye height for a child. Tune this after a real headset test —
  // the .blend has no chair/seated-eye marker, this is a reasonable default.
  eyeHeight: 1.15,

  // The child's seat: inferred empty front-row slot (see note above).
  userSeat: { x: 2.9, y: 1.15, z: 1.1 },

  // Which way the child needs to face to look at the teacher/blackboard.
  // Verified empirically by rendering all 4 cardinal yaws and screenshotting
  // — 90° is the one that actually shows the blackboard + podium in view.
  // (The naive "teacher is at +Z so yaw 180°" math didn't match reality,
  // so don't re-derive this from first principles — trust the screenshot.)
  userSeatYaw: 90,

  // Teacher, from the 'teacher' armature (Blender -0.95,-3.63,0.00 / yaw 174.6°)
  teacher: {
    pos: '-0.95 0 3.63',
    // Teacher's yaw in-scene was ~180° relative to the students (facing them).
    // Individual-export files usually bake this into the mesh already
    // (Blender "Apply Transform" on export) — start at 0 and only add yaw
    // here if the teacher visually faces the wrong way once you load it.
    rot: '0 0 0',
  },

  // Peer students, from the 6 armatures (bryce, liz, leo, megan, remy, sophie).
  // Only two replacement meshes exist (student_male.glb / student_female.glb),
  // so the male/female assignment below is arbitrary visual variety, not tied
  // to which original Mixamo character stood there.
  peers: [
    { id: 'bryce',  pos: '-2.90 0 -0.39', model: '#student-male'   },
    { id: 'liz',    pos: '-0.96 0 -0.35', model: '#student-female' },
    { id: 'leo',    pos: '2.96 0 -0.43',  model: '#student-male'   },
    { id: 'megan',  pos: '-2.91 0 1.06',  model: '#student-female' },
    { id: 'remy',   pos: '-0.94 0 1.14',  model: '#student-male'   },
    { id: 'sophie', pos: '1.00 0 1.14',   model: '#student-female' },
  ],

  // Verified from parsing the glb JSON directly: each character file has
  // exactly one animation clip and it is literally named "Animation".
  // If Vansh re-exports with named actions later, update this.
  defaultClip: 'Animation',

  // Gaze-dwell fuse timer (ms). Longer = fewer accidental selections,
  // which matters for kids with motor-control differences.
  gazeFuseMs: 1800,
};
