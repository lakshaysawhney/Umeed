/**
 * The scripted classroom scenario: a minimal but complete graded-exposure
 * loop — lecture -> direct address -> gaze-dwell choice -> feedback.
 *
 * This is deliberately generic (setState + speak + reveal/hide choices) so
 * swapping in new scenes later (birthday party, barber shop) means writing
 * a new STEPS array, not new engine code.
 */
window.AuraScenario = (function () {
  const cfg = window.AURA_CONFIG;

  function setTeacherState(el, clip) {
    // "Swap whole models" approach: today there is only one clip
    // (cfg.defaultClip) baked into teacher.glb. Once Vansh exports extra
    // states (e.g. teacher_walk.glb, teacher_praise.glb), point this at
    // the new asset id instead of just restarting the same clip:
    //
    //   el.setAttribute('gltf-model', '#teacher-walk');
    //
    // and add matching <a-asset-item> entries in index.html.
    el.setAttribute('animation-mixer', `clip: ${clip}; loop: repeat; clampWhenFinished: false`);
  }

  function run() {
    const teacher = document.querySelector('#teacher');
    const panel = document.querySelector('#interactive-panel');
    const choiceA = document.querySelector('#choice-a');
    const choiceB = document.querySelector('#choice-b');

    AuraSpeech.init('#teacher-subtitle');
    setTeacherState(teacher, cfg.defaultClip);

    // Dialogue is Hinglish (Roman-script, code-mixed Hindi+English) —
    // matches how this is meant to be spoken aloud, not just read. Keep
    // planet names in English (Mars/Jupiter) since that's how they're
    // normally said in Hinglish too, not translated to Mangal/Brihaspati.
    function step1_greet() {
      AuraSpeech.speak(
        'Good morning class! Aaj hum Solar System ke baare mein seekhenge.',
        step2_address
      );
    }

    function step2_address() {
      setTimeout(() => {
        AuraSpeech.speak(
          'Alex, tell me — kaunsa planet ko Red Planet kaha jaata hai?',
          () => panel.setAttribute('visible', 'true')
        );
      }, 1200);
    }

    function step3_handleAnswer(isCorrect) {
      panel.setAttribute('visible', 'false');
      const line = isCorrect
        ? 'Shaabash Alex! Mars Red Planet hai.'
        : 'Koi baat nahi, acchi koshish thi! Red Planet asal mein Mars hota hai — chalo yaad rakhte hain.';
      AuraSpeech.speak(line, () => {
        // Loop back into idle lecture state; a real build would advance
        // to the next question here instead of repeating.
        setTeacherState(teacher, cfg.defaultClip);
      });
    }

    choiceA.addEventListener('click', () => step3_handleAnswer(true));
    choiceB.addEventListener('click', () => step3_handleAnswer(false));

    // Give the scene a moment to render before speaking, otherwise
    // speechSynthesis can fire before the WebXR canvas has painted.
    setTimeout(step1_greet, 1500);
  }

  return { run };
})();
