/**
 * Neural Indian TTS + Web Speech fallback + gentle Web Audio chimes.
 * Mirrors vr-classroom/js/speech.js for consistent mobile/desktop behavior.
 */
window.AuraSpeech = (function () {
  const cfg = window.AURA_BARBER_CONFIG;
  const audioCache = new Map();
  const inflight = new Map();
  const player = new Audio();
  player.preload = 'auto';

  let unlocked = false;
  let audioCtx = null;
  let cachedVoices = [];
  let lastSpoken = null;
  let paused = false;
  let watchdogTimer = null;
  let activeDone = null;

  const BCP47_MAP = {
    en: 'en-IN',
    hinglish: 'hi-IN',
    hi: 'hi-IN',
    pa: 'hi-IN',
    mr: 'mr-IN',
    ta: 'ta-IN',
    te: 'te-IN',
    bn: 'bn-IN',
    gu: 'gu-IN',
    kn: 'kn-IN',
  };

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    try {
      player.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      player.play().catch(() => {});
    } catch {}
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx && !audioCtx) audioCtx = new Ctx();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    } catch {}
  }

  window.addEventListener('pointerdown', unlock, { once: true, passive: true });
  window.addEventListener('touchstart', unlock, { once: true, passive: true });

  function refreshVoices() {
    if ('speechSynthesis' in window) {
      cachedVoices = window.speechSynthesis.getVoices();
    }
  }
  if ('speechSynthesis' in window) {
    refreshVoices();
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }

  function cacheKey(text, role, lang) {
    return `${lang}|${role}|${text}`;
  }

  function fetchTtsUrl(text, role, lang) {
    const key = cacheKey(text, role, lang);
    if (audioCache.has(key)) return Promise.resolve(audioCache.get(key));
    if (inflight.has(key)) return inflight.get(key);

    const p = fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang, role }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        audioCache.set(key, url);
        inflight.delete(key);
        return url;
      })
      .catch((err) => {
        inflight.delete(key);
        throw err;
      });

    inflight.set(key, p);
    return p;
  }

  async function warmAll(items) {
    const lang = (cfg && cfg.params && cfg.params.lang) || 'hinglish';
    const unique = [];
    const seen = new Set();
    (items || []).forEach((it) => {
      if (!it || !it.text) return;
      const k = cacheKey(it.text, it.role || 'teacher', lang);
      if (!seen.has(k)) {
        seen.add(k);
        unique.push({ text: it.text, role: it.role || 'teacher' });
      }
    });

    try {
      await fetch('/api/tts/warm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, items: unique }),
      });
    } catch {}

    for (let i = 0; i < unique.length; i += 4) {
      const batch = unique.slice(i, i + 4);
      await Promise.all(
        batch.map((it) => fetchTtsUrl(it.text, it.role, lang).catch(() => {}))
      );
    }
  }

  function clearWatchdog() {
    if (watchdogTimer) {
      clearTimeout(watchdogTimer);
      watchdogTimer = null;
    }
  }

  function stop() {
    clearWatchdog();
    activeDone = null;
    player.onended = null;
    player.onerror = null;
    try { player.pause(); } catch {}
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function pause() {
    paused = true;
    clearWatchdog();
    try {
      if (!player.paused) player.pause();
    } catch {}
    if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
    }
  }

  function resume() {
    paused = false;
    try {
      if (player.paused && player.src && activeDone) {
        player.play().catch(() => {});
      }
    } catch {}
    if ('speechSynthesis' in window && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  }

  function speakWebFallback(text, lang, done) {
    if (!('speechSynthesis' in window)) {
      const holdMs = Math.max(1600, text.length * 50);
      watchdogTimer = setTimeout(done, holdMs);
      return;
    }
    const bcp47 = BCP47_MAP[lang] || 'hi-IN';
    const prefix = bcp47.split('-')[0].toLowerCase();
    const voice =
      cachedVoices.find((v) => v.lang && v.lang.toLowerCase() === bcp47.toLowerCase()) ||
      cachedVoices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix)) ||
      null;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    } else {
      utter.lang = bcp47;
    }
    utter.rate = 0.88;
    utter.pitch = 1.05;

    const maxWaitMs = Math.max(3500, text.length * 95);
    watchdogTimer = setTimeout(done, maxWaitMs);

    utter.onend = done;
    utter.onerror = done;
    window.speechSynthesis.speak(utter);
  }

  async function speak(optsOrText, onEndArg) {
    const opts = typeof optsOrText === 'string'
      ? { text: optsOrText, role: 'teacher', onEnd: onEndArg }
      : (optsOrText || {});

    const text = (opts.text || '').trim();
    const role = opts.role || 'teacher';
    const onEnd = opts.onEnd;
    const lang = (cfg && cfg.params && cfg.params.lang) || 'hinglish';

    if (!text) {
      if (onEnd) onEnd();
      return;
    }

    lastSpoken = { text, role };
    stop();

    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      clearWatchdog();
      activeDone = null;
      if (!paused && onEnd) onEnd();
    };
    activeDone = done;

    try {
      const url = await fetchTtsUrl(text, role, lang);
      if (paused) return;

      player.src = url;
      player.onended = done;
      player.onerror = () => speakWebFallback(text, lang, done);

      const maxWaitMs = Math.max(4500, text.length * 110);
      watchdogTimer = setTimeout(done, maxWaitMs);

      try {
        await player.play();
      } catch (playErr) {
        if (playErr && playErr.name === 'NotAllowedError') {
          // Browser blocked autoplay before first user gesture — resume neural MP3
          // on the very first click/drag/key instead of falling back to robotic TTS.
          const resumeNeural = () => {
            unlock();
            if (!finished && !paused && player.src === url) {
              player.play().catch(() => {});
            }
          };
          window.addEventListener('pointerdown', resumeNeural, { once: true, passive: true });
          window.addEventListener('keydown', resumeNeural, { once: true });
        } else {
          throw playErr;
        }
      }
    } catch {
      if (!paused) speakWebFallback(text, lang, done);
    }
  }

  function repeatLast() {
    if (!lastSpoken) return;
    speak({ text: lastSpoken.text, role: lastSpoken.role });
  }

  function playChime(kind) {
    if (cfg && cfg.params && cfg.params.sound === false) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const notes = kind === 'celebrate' ? [523.25, 659.25, 783.99] : [523.25, 659.25];
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = audioCtx.currentTime + idx * 0.10;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.33);
      });
    } catch {}
  }

  return { unlock, speak, stop, pause, resume, repeatLast, warmAll, playChime };
})();
