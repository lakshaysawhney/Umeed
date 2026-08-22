/**
 * Calm, slow text-to-speech helper tuned for neurodiverse comprehension,
 * plus a subtitle sync so nothing is audio-only (accessibility + kids who
 * are non-verbal or find synthesized voices hard to parse still get text).
 */
window.AuraSpeech = (function () {
  let subtitleEl = null;
  let cachedVoices = [];

  // getVoices() is often empty on the very first call — the list loads
  // async and fires 'voiceschanged' once ready (especially on mobile).
  function refreshVoices() {
    if ('speechSynthesis' in window) {
      cachedVoices = window.speechSynthesis.getVoices();
    }
  }
  if ('speechSynthesis' in window) {
    refreshVoices();
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }

  // Our dialogue is Hinglish written in Roman script. A default en-US/
  // en-GB voice will read the Hindi words phonetically wrong, so prefer
  // an actual Hindi voice if the device has one installed.
  function pickVoice() {
    return cachedVoices.find((v) => v.lang && v.lang.toLowerCase().startsWith('hi')) || null;
  }

  function init(subtitleSelector) {
    subtitleEl = document.querySelector(subtitleSelector);
  }

  function speak(text, onEnd) {
    if (subtitleEl) subtitleEl.setAttribute('value', text);

    if (!('speechSynthesis' in window)) {
      // No TTS available (e.g. some in-app browsers) — hold the subtitle
      // for a readable duration, then continue the scenario.
      const holdMs = Math.max(1800, text.length * 60);
      setTimeout(() => onEnd && onEnd(), holdMs);
      return;
    }

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const hindiVoice = pickVoice();
    if (hindiVoice) {
      utter.voice = hindiVoice;
      utter.lang = hindiVoice.lang;
    } else {
      // No Hindi voice installed — still hint the engine at Hindi
      // phonetics for the Romanized words. Android's built-in Google TTS
      // in particular partially honors this even without a dedicated
      // voice; other engines will just fall back to their default voice.
      utter.lang = 'hi-IN';
    }
    utter.rate = 0.85;   // slower than default — easier to follow
    utter.pitch = 1.05;  // slightly warm/friendly, not flat
    utter.onend = () => onEnd && onEnd();
    utter.onerror = () => onEnd && onEnd(); // never let a TTS glitch stall the scenario
    window.speechSynthesis.speak(utter);
  }

  return { init, speak };
})();
