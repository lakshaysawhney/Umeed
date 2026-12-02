/**
 * 5-Act, 5-10 Minute Interactive Classroom Scenario State Machine.
 * - Audio-only dialogue in the selected Indian language / Hinglish (zero subtitles)
 * - Gaze-interactive teacher, 6 peers, blackboard visuals, and desk choice cards
 */
window.AuraScenario = (function () {
  const cfg = window.AURA_CONFIG;
  const locales = window.AURA_LOCALES;
  const speech = window.AuraSpeech;

  let pack = null;
  let childName = 'Aarav';
  let paused = false;
  let resumeCallback = null;
  let currentAct = 'init';
  let peersGreeted = new Set();
  let peerBusy = false;
  let peersEnabled = false;
  let chosenFeeling = '';
  let completed = false;
  let bbCanvas = null;
  let bbTexture = null;

  function setNpcAction(selector, action, durationMs) {
    const el = document.querySelector(selector);
    if (el && el.components && el.components['npc-animator']) {
      el.components['npc-animator'].setAction(action, durationMs);
    }
  }

  function initBlackboard() {
    const bb = document.querySelector('#blackboard-screen');
    if (!bb) return;
    bbCanvas = document.createElement('canvas');
    bbCanvas.width = 1024;
    bbCanvas.height = 384;
    bbTexture = new THREE.CanvasTexture(bbCanvas);
    bbTexture.colorSpace = THREE.SRGBColorSpace;
    const apply = () => {
      const mesh = bb.getObject3D('mesh');
      if (mesh) {
        mesh.material = new THREE.MeshBasicMaterial({ map: bbTexture });
      }
    };
    if (bb.getObject3D('mesh')) apply();
    bb.addEventListener('object3dset', apply);
    setBlackboard('welcome');
  }

  function setBlackboard(slide, extra) {
    if (!bbCanvas || !bbTexture) return;
    window.AuraCanvasUI.drawBlackboard(bbCanvas, slide, extra);
    bbTexture.needsUpdate = true;
  }

  function clearCards() {
    const panel = document.querySelector('#interactive-panel');
    if (panel) panel.setAttribute('visible', 'false');
    for (let i = 1; i <= 4; i++) {
      const card = document.querySelector(`#card-${i}`);
      if (!card) continue;
      card.setAttribute('visible', 'false');
      card.classList.remove('gazeable');
      card.onclick = null;
    }
  }

  function showCards(defs) {
    const panel = document.querySelector('#interactive-panel');
    clearCards();
    if (!defs || defs.length === 0) return;

    const layouts = {
      1: ['0 0 0'],
      2: ['-0.32 0 0', '0.32 0 0'],
      4: ['-0.48 0.14 0', '0.48 0.14 0', '-0.48 -0.14 0', '0.48 -0.14 0'],
    };
    const positions = layouts[defs.length] || layouts[2];
    const size = defs.length === 4 ? { w: 0.40, h: 0.20 } : { w: 0.50, h: 0.26 };

    defs.forEach((def, idx) => {
      const card = document.querySelector(`#card-${idx + 1}`);
      if (!card) return;
      card.setAttribute('position', positions[idx] || '0 0 0');
      card.setAttribute('width', String(size.w));
      card.setAttribute('height', String(size.h));
      card.setAttribute('visible', 'true');
      card.classList.add('gazeable');
      card.setAttribute('canvas-card', {
        label: def.label,
        icon: def.icon || '',
        bg: def.bg || '#0288D1',
        border: def.border || '#7DD3FC',
        fontSize: defs.length === 4 ? 48 : 44,
      });
      card.onclick = () => {
        if (paused) return;
        speech.playChime('select');
        clearCards();
        if (def.onSelect) def.onSelect();
      };
    });

    if (panel) panel.setAttribute('visible', 'true');
  }

  function say(lineKey, role, onDone, peerId, speakerSelector) {
    const raw = peerId ? pack.peers[peerId] : pack[lineKey];
    const text = locales.format(raw, { child: childName });
    const targetSel = speakerSelector || (peerId ? `#peer-${peerId}` : '#teacher');

    const run = () => {
      if (paused) {
        resumeCallback = run;
        return;
      }
      setNpcAction(targetSel, 'speak');
      speech.speak({
        text,
        role: role || 'teacher',
        onEnd: () => {
          setNpcAction(targetSel, 'lookAtUser', 1200);
          if (paused) {
            resumeCallback = onDone;
            return;
          }
          if (onDone) onDone();
        },
      });
    };
    run();
  }

  function warmSessionAudio() {
    const items = [];
    Object.keys(pack).forEach((k) => {
      if (k === 'peers') return;
      const role = k === 'act3_ananyaLine' || k.startsWith('act3_q2_') ? 'peer_female' : 'teacher';
      items.push({ text: locales.format(pack[k], { child: childName }), role });
    });
    cfg.peers.forEach((p) => {
      if (pack.peers && pack.peers[p.id]) {
        items.push({ text: locales.format(pack.peers[p.id], { child: childName }), role: p.voiceRole });
      }
    });
    speech.warmAll(items);
  }

  // ---------------- 5-ACT CLASSROOM PLOT ----------------

  function act1_welcome() {
    currentAct = 'act1';
    setBlackboard('welcome');

    say('act1_welcome', 'teacher', () => {
      showCards([
        {
          label: locales.UI.cardWave,
          icon: '👋',
          bg: '#0F766E',
          border: '#5EEAD4',
          onSelect: () => {
            setNpcAction('#teacher', 'nod', 1800);
            say('act1_afterWave', 'teacher', () => setTimeout(act2_meetPeers, 250));
          },
        },
      ]);
    });
  }

  function act2_meetPeers() {
    currentAct = 'act2';
    peersEnabled = true;
    setBlackboard('peers', { count: peersGreeted.size });
    setNpcAction('#teacher', 'idle');

    say('act2_invite', 'teacher');
  }

  function handlePeerGaze(peer) {
    if (!peersEnabled || peerBusy || paused || currentAct !== 'act2') return;
    peerBusy = true;

    const already = peersGreeted.has(peer.id);
    peersGreeted.add(peer.id);
    setBlackboard('peers', { count: peersGreeted.size });

    // Highlight nameplate gently
    const tag = document.querySelector(`#peer-tag-${peer.id}`);
    if (tag) {
      tag.setAttribute('canvas-card', {
        label: peer.name,
        bg: '#065F46',
        border: '#34D399',
      });
    }

    speech.playChime('select');
    setNpcAction(`#peer-${peer.id}`, 'wave', 2200);

    say(null, peer.voiceRole, () => {
      peerBusy = false;
      if (!already && peersGreeted.size === 2) {
        say('act2_enoughPeers', 'teacher', () => {
          showCards([
            {
              label: locales.UI.cardReady,
              bg: '#0288D1',
              border: '#7DD3FC',
              onSelect: () => {
                peersEnabled = false;
                act3_lesson1();
              },
            },
          ]);
        });
      }
    }, peer.id, `#peer-${peer.id}`);
  }

  function act3_lesson1() {
    currentAct = 'act3_q1';
    peersEnabled = false;
    setBlackboard('solar');

    say('act3_q1_intro', 'teacher', () => {
      say('act3_q1_raisePrompt', 'teacher', () => {
        showCards([
          {
            label: locales.UI.cardRaiseHand,
            icon: '✋',
            bg: '#B45309',
            border: '#FCD34D',
            onSelect: () => {
              setNpcAction('#teacher', 'nod', 1500);
              say('act3_q1_ask', 'teacher', () => {
                showCards([
                  {
                    label: locales.UI.cardMars,
                    bg: '#B91C1C',
                    border: '#FCA5A5',
                    onSelect: () => {
                      setNpcAction('#teacher', 'nod', 1800);
                      speech.playChime('celebrate');
                      say('act3_q1_correct', 'teacher', () => setTimeout(act3_lesson2, 250));
                    },
                  },
                  {
                    label: locales.UI.cardJupiter,
                    bg: '#1D4ED8',
                    border: '#93C5FD',
                    onSelect: () => {
                      say('act3_q1_wrong', 'teacher', () => setTimeout(act3_lesson2, 250));
                    },
                  },
                ]);
              });
            },
          },
        ]);
      });
    });
  }

  function act3_lesson2() {
    currentAct = 'act3_q2';
    setBlackboard('rules');
    setNpcAction('#peer-liz', 'raiseHand', 3500);

    say('act3_peerModel', 'teacher', () => {
      say('act3_ananyaLine', 'peer_female', () => {
        showCards([
          {
            label: locales.UI.cardRuleRaise,
            bg: '#0F766E',
            border: '#5EEAD4',
            onSelect: () => {
              setNpcAction('#peer-liz', 'nod', 1800);
              speech.playChime('celebrate');
              say('act3_q2_correct', 'peer_female', () => setTimeout(act3_lesson3, 250), null, '#peer-liz');
            },
          },
          {
            label: locales.UI.cardRuleShout,
            bg: '#475569',
            border: '#CBD5E1',
            onSelect: () => {
              say('act3_q2_wrong', 'peer_female', () => setTimeout(act3_lesson3, 250), null, '#peer-liz');
            },
          },
        ]);
      }, null, '#peer-liz');
    });
  }

  function act3_lesson3() {
    currentAct = 'act3_q3';

    say('act3_q3_ask', 'teacher', () => {
      showCards([
        {
          label: locales.UI.cardHelpAsk,
          bg: '#0F766E',
          border: '#5EEAD4',
          onSelect: () => {
            setNpcAction('#teacher', 'nod', 1800);
            speech.playChime('celebrate');
            say('act3_q3_correct', 'teacher', () => setTimeout(act4_feelingsCheckin, 250));
          },
        },
        {
          label: locales.UI.cardHelpHide,
          bg: '#475569',
          border: '#CBD5E1',
          onSelect: () => {
            say('act3_q3_wrong', 'teacher', () => setTimeout(act4_feelingsCheckin, 250));
          },
        },
      ]);
    });
  }

  function act4_feelingsCheckin() {
    currentAct = 'act4';
    setNpcAction('#teacher', 'lookAtUser');

    const finishWithBreath = () => {
      let step = 0;
      const timer = setInterval(() => {
        const phase = (step % 40) / 40;
        setBlackboard('breathe', { phase, cue: phase < 0.5 ? 'Breathe In...' : 'Breathe Out...' });
        step += 1;
        if (step > 100) {
          clearInterval(timer);
          act5_wrapUp();
        }
      }, 110);
      say('act4_breathe', 'teacher');
    };

    const finishGood = () => {
      speech.playChime('celebrate');
      say('act4_good', 'teacher', act5_wrapUp);
    };

    say('act4_checkin', 'teacher', () => {
      showCards([
        {
          label: locales.UI.feelHappy,
          icon: '😄',
          bg: '#065F46',
          border: '#34D399',
          onSelect: () => { chosenFeeling = 'happy'; finishGood(); },
        },
        {
          label: locales.UI.feelOkay,
          icon: '🙂',
          bg: '#1E40AF',
          border: '#93C5FD',
          onSelect: () => { chosenFeeling = 'okay'; finishGood(); },
        },
        {
          label: locales.UI.feelBreak,
          icon: '😐',
          bg: '#92400E',
          border: '#FCD34D',
          onSelect: () => { chosenFeeling = 'unsure'; finishWithBreath(); },
        },
        {
          label: locales.UI.feelLoud,
          icon: '😣',
          bg: '#991B1B',
          border: '#FCA5A5',
          onSelect: () => { chosenFeeling = 'uncomfortable'; finishWithBreath(); },
        },
      ]);
    });
  }

  function act5_wrapUp() {
    currentAct = 'act5';
    completed = true;
    setBlackboard('done');
    setNpcAction('#teacher', 'nod', 3000);
    cfg.peers.forEach((p) => setNpcAction(`#peer-${p.id}`, 'wave', 3500));
    speech.playChime('celebrate');

    say('act5_wrapup', 'teacher', () => {
      showCards([
        {
          label: locales.UI.cardFinish,
          icon: '⭐',
          bg: '#0F766E',
          border: '#5EEAD4',
          onSelect: () => window.AuraControls.exitToDebrief(),
        },
      ]);
    });
  }

  function bindPeerListeners() {
    cfg.peers.forEach((peer) => {
      const hit = document.querySelector(`#peer-hit-${peer.id}`);
      if (!hit) return;
      hit.addEventListener('click', () => handlePeerGaze(peer));
    });
  }

  function pause() {
    paused = true;
    speech.pause();
  }

  function resume() {
    paused = false;
    speech.resume();
    if (resumeCallback) {
      const cb = resumeCallback;
      resumeCallback = null;
      cb();
    }
  }

  function getSummary() {
    return {
      completed,
      peersGreeted: peersGreeted.size,
      feeling: chosenFeeling,
    };
  }

  function run() {
    childName = cfg.params.child;
    pack = locales.getPack(cfg.params.lang);
    initBlackboard();
    bindPeerListeners();
    warmSessionAudio();
    setTimeout(act1_welcome, 600);
  }

  return { run, pause, resume, setBlackboard, getSummary };
})();
