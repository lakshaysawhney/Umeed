/**
 * 5-Act, ~10-Minute "Period 1: English" Classroom Scenario State Machine.
 * - Audio-only dialogue in the selected Indian language / Hinglish (zero subtitles)
 * - Progressive 2-wave TTS warming (Wave 1 immediate, Wave 2 background)
 * - 2-step Blackboard -> Desk Notebook copying + Teacher aisle-walking work check
 * - Classroom rules: No shouting, No pushing, Taking permission before leaving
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
  let notebookChecked = false;
  let rulesPracticed = false;
  let completed = false;
  let bbCanvas = null;
  let bbTexture = null;

  function setNpcAction(selector, action, durationMs) {
    const el = document.querySelector(selector);
    if (el && el.components && el.components['npc-animator']) {
      el.components['npc-animator'].setAction(action, durationMs);
    }
  }

  function setAllPeersAction(action, durationMs) {
    cfg.peers.forEach((p) => setNpcAction(`#peer-${p.id}`, action, durationMs));
  }

  function walkTeacher(waypoints, onArrive) {
    const el = document.querySelector('#teacher');
    if (el && el.components && el.components['npc-animator']) {
      el.components['npc-animator'].walkTo(waypoints, onArrive);
    } else if (onArrive) {
      onArrive();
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
      if (mesh) mesh.material = new THREE.MeshBasicMaterial({ map: bbTexture });
    };
    if (bb.getObject3D('mesh')) apply();
    bb.addEventListener('object3dset', apply);
    setBlackboard('welcome');
  }

  function setBlackboard(slide, extra) {
    if (!bbCanvas || !bbTexture) return;
    window.AuraDeskUI.drawEnglishBlackboard(bbCanvas, slide, extra);
    bbTexture.needsUpdate = true;
  }

  function setNotebook(patch) {
    const nb = document.querySelector('#desk-notebook');
    if (!nb) return;
    const cur = nb.getAttribute('desk-notebook') || {};
    nb.setAttribute('desk-notebook', Object.assign({}, cur, patch));
    if (patch.waitingWrite) nb.classList.add('gazeable');
    else nb.classList.remove('gazeable');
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
        fontSize: defs.length === 4 ? 48 : 42,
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
          setNpcAction(targetSel, 'lookAtUser', 1000);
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

  async function warmSessionProgressive() {
    const wave1Keys = ['act1_welcome', 'act1_afterWave', 'act1_rules', 'act2_invite', 'act2_enoughPeers'];
    const wave1 = wave1Keys.map((k) => ({ text: locales.format(pack[k], { child: childName }), role: 'teacher' }));
    cfg.peers.forEach((p) => {
      if (pack.peers && pack.peers[p.id]) {
        wave1.push({ text: locales.format(pack.peers[p.id], { child: childName }), role: p.voiceRole });
      }
    });

    const wave2 = [];
    Object.keys(pack).forEach((k) => {
      if (k === 'peers' || wave1Keys.includes(k)) return;
      let role = 'teacher';
      if (k === 'act3_kabirBlurt' || k === 'act3_kabirSorry' || k === 'act5_devBell') role = 'peer_male';
      else if (k === 'act3_ananyaAsk' || k.startsWith('act3_q2_')) role = 'peer_female';
      wave2.push({ text: locales.format(pack[k], { child: childName }), role });
    });

    // Warm Act 1-2 first, then Acts 3-5 quietly in background
    await speech.warmAll(wave1);
    speech.warmAll(wave2);
  }

  // ---------------- 5-ACT ENGLISH PERIOD PLOT ----------------

  function act1_welcome() {
    currentAct = 'act1';
    setBlackboard('welcome');
    speech.playBell();

    setTimeout(() => {
      say('act1_welcome', 'teacher', () => {
        showCards([
          {
            label: locales.UI.cardWave,
            icon: '👋',
            bg: '#0F766E',
            border: '#5EEAD4',
            onSelect: () => {
              setNpcAction('#teacher', 'nod', 1500);
              say('act1_afterWave', 'teacher', () => {
                say('act1_rules', 'teacher', () => setTimeout(act2_meetPeers, 250));
              });
            },
          },
        ]);
      });
    }, 350);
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

    const tag = document.querySelector(`#peer-tag-${peer.id}`);
    if (tag) {
      tag.setAttribute('canvas-card', { label: peer.name, bg: '#065F46', border: '#34D399' });
    }

    speech.playChime('select');
    setNpcAction(`#peer-${peer.id}`, 'wave', 2000);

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
                act3_englishLesson();
              },
            },
          ]);
        });
      }
    }, peer.id, `#peer-${peer.id}`);
  }

  function act3_englishLesson() {
    currentAct = 'act3';
    peersEnabled = false;
    setBlackboard('nouns');
    setAllPeersAction('lookAtBoard');

    say('act3_nounIntro', 'teacher', () => {
      // Kabir blurts out excitedly -> teacher gently reinforces No Shouting rule
      say('act3_kabirBlurt', 'peer_male', () => {
        say('act3_teacherNoShout', 'teacher', () => {
          setNpcAction('#peer-leo', 'nod', 1500);
          say('act3_kabirSorry', 'peer_male', () => {
            rulesPracticed = true;
            // Peers raise hands to model turn-taking
            setNpcAction('#peer-liz', 'raiseHand', 4000);
            setNpcAction('#peer-remy', 'raiseHand', 4000);

            say('act3_q1_raisePrompt', 'teacher', () => {
              showCards([
                {
                  label: locales.UI.cardRaiseHand,
                  icon: '✋',
                  bg: '#B45309',
                  border: '#FCD34D',
                  onSelect: () => {
                    setAllPeersAction('lookAtUser', 1500);
                    setNpcAction('#teacher', 'nod', 1400);
                    say('act3_q1_ask', 'teacher', () => {
                      showCards([
                        {
                          label: locales.UI.cardSchool,
                          bg: '#0F766E',
                          border: '#5EEAD4',
                          onSelect: () => {
                            setNpcAction('#teacher', 'nod', 1600);
                            speech.playChime('celebrate');
                            say('act3_q1_correct', 'teacher', () => setTimeout(act3_peerTurn, 250));
                          },
                        },
                        {
                          label: locales.UI.cardHappy,
                          bg: '#475569',
                          border: '#CBD5E1',
                          onSelect: () => {
                            say('act3_q1_wrong', 'teacher', () => setTimeout(act3_peerTurn, 250));
                          },
                        },
                      ]);
                    });
                  },
                },
              ]);
            });
          }, null, '#peer-leo');
        });
      }, null, '#peer-leo');
    });
  }

  function act3_peerTurn() {
    setNpcAction('#peer-liz', 'raiseHand', 3000);
    say('act3_ananyaAsk', 'peer_female', () => {
      showCards([
        {
          label: locales.UI.cardPlease,
          bg: '#0F766E',
          border: '#5EEAD4',
          onSelect: () => {
            setNpcAction('#peer-liz', 'nod', 1600);
            speech.playChime('celebrate');
            say('act3_q2_correct', 'peer_female', () => setTimeout(act4_copyFromBlackboard, 250), null, '#peer-liz');
          },
        },
        {
          label: locales.UI.cardGrab,
          bg: '#475569',
          border: '#CBD5E1',
          onSelect: () => {
            say('act3_q2_wrong', 'peer_female', () => setTimeout(act4_copyFromBlackboard, 250), null, '#peer-liz');
          },
        },
      ]);
    }, null, '#peer-liz');
  }

  function act4_copyFromBlackboard() {
    currentAct = 'act4_copy';
    setAllPeersAction('lookAtBoard');
    let lineIdx = 0;

    const bbTarget = document.querySelector('#blackboard-copy-target');
    const nb = document.querySelector('#desk-notebook');
    if (nb) nb.setAttribute('visible', 'true');

    const promptBoardLine = () => {
      setBlackboard('copy', { activeLine: lineIdx });
      setNotebook({ copiedCount: lineIdx, waitingWrite: false });
      bbTarget.setAttribute('visible', 'true');
      bbTarget.classList.add('gazeable');

      bbTarget.onclick = () => {
        if (paused) return;
        bbTarget.classList.remove('gazeable');
        bbTarget.setAttribute('visible', 'false');
        bbTarget.onclick = null;

        speech.playChime('select');
        setNotebook({ copiedCount: lineIdx, waitingWrite: true });
        const cueKey = lineIdx === 0 ? 'act4_copyBoard1' : 'act4_copyNotebookCue';
        say(cueKey, 'teacher');

        nb.onclick = () => {
          if (paused) return;
          nb.onclick = null;
          lineIdx += 1;
          speech.playChime('select');
          setNotebook({ copiedCount: lineIdx, waitingWrite: false });

          if (lineIdx < 3) {
            const nextBoardKey = lineIdx === 1 ? 'act4_copyBoard2' : 'act4_copyBoard3';
            say(nextBoardKey, 'teacher', promptBoardLine);
          } else {
            act4_teacherCheckWork();
          }
        };
      };
    };

    say('act4_copyIntro', 'teacher', promptBoardLine);
  }

  function act4_teacherCheckWork() {
    currentAct = 'act4_check';
    say('act4_copyDone', 'teacher', () => {
      showCards([
        {
          label: locales.UI.cardCheckWork,
          icon: '✋',
          bg: '#B45309',
          border: '#FCD34D',
          onSelect: () => {
            // Teacher walks along open front aisle to child's desk
            say('act4_walkOver', 'teacher');
            walkTeacher(
              [{ x: -0.95, z: 2.45 }, { x: 2.35, z: 2.35 }],
              () => {
                setNpcAction('#teacher', 'inspectDesk');
                notebookChecked = true;
                setNotebook({ copiedCount: 3, waitingWrite: false, checked: true });
                speech.playChime('celebrate');

                say('act4_checkPraise', 'teacher', () => {
                  // Teacher walks back to podium
                  walkTeacher(
                    [{ x: 2.35, z: 2.35 }, { x: -0.95, z: 2.45 }, { x: -0.95, z: 3.63 }],
                    () => setTimeout(act5_feelingsAndDismissal, 250)
                  );
                });
              }
            );
          },
        },
      ]);
    });
  }

  function act5_feelingsAndDismissal() {
    currentAct = 'act5';
    const nb = document.querySelector('#desk-notebook');
    if (nb) nb.setAttribute('visible', 'false');
    setNpcAction('#teacher', 'lookAtUser');

    const afterFeelings = () => {
      say('act5_devBell', 'peer_male', () => {
        say('act5_noPushAsk', 'teacher', () => {
          showCards([
            {
              label: locales.UI.cardWaitCalmly,
              bg: '#0F766E',
              border: '#5EEAD4',
              onSelect: () => {
                setNpcAction('#teacher', 'nod', 1500);
                speech.playChime('celebrate');
                say('act5_noPushCorrect', 'teacher', act5_bellPermission);
              },
            },
            {
              label: locales.UI.cardPushAhead,
              bg: '#475569',
              border: '#CBD5E1',
              onSelect: () => {
                say('act5_noPushWrong', 'teacher', act5_bellPermission);
              },
            },
          ]);
        });
      }, null, '#peer-remy');
    };

    const finishWithBreath = () => {
      let step = 0;
      const timer = setInterval(() => {
        const phase = (step % 40) / 40;
        setBlackboard('breathe', { phase, cue: phase < 0.5 ? 'Breathe In...' : 'Breathe Out...' });
        step += 1;
        if (step > 85) {
          clearInterval(timer);
          afterFeelings();
        }
      }, 110);
      say('act5_breathe', 'teacher');
    };

    say('act5_feelings', 'teacher', () => {
      showCards([
        { label: locales.UI.feelHappy, icon: '😄', bg: '#065F46', border: '#34D399', onSelect: () => { chosenFeeling = 'happy'; speech.playChime('celebrate'); say('act5_good', 'teacher', afterFeelings); } },
        { label: locales.UI.feelOkay, icon: '🙂', bg: '#1E40AF', border: '#93C5FD', onSelect: () => { chosenFeeling = 'okay'; speech.playChime('celebrate'); say('act5_good', 'teacher', afterFeelings); } },
        { label: locales.UI.feelBreak, icon: '😐', bg: '#92400E', border: '#FCD34D', onSelect: () => { chosenFeeling = 'unsure'; finishWithBreath(); } },
        { label: locales.UI.feelLoud, icon: '😣', bg: '#991B1B', border: '#FCA5A5', onSelect: () => { chosenFeeling = 'uncomfortable'; finishWithBreath(); } },
      ]);
    });
  }

  function act5_bellPermission() {
    speech.playBell();
    setBlackboard('done');
    completed = true;

    setTimeout(() => {
      say('act5_bellPermission', 'teacher', () => {
        showCards([
          {
            label: locales.UI.cardAskLeave,
            icon: '✋',
            bg: '#B45309',
            border: '#FCD34D',
            onSelect: () => {
              setNpcAction('#teacher', 'nod', 2000);
              setAllPeersAction('wave', 3000);
              speech.playChime('celebrate');
              say('act5_permissionGranted', 'teacher', () => {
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
            },
          },
        ]);
      });
    }, 350);
  }

  function bindPeerListeners() {
    cfg.peers.forEach((peer) => {
      const hit = document.querySelector(`#peer-hit-${peer.id}`);
      if (hit) hit.addEventListener('click', () => handlePeerGaze(peer));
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
      notebookChecked,
      rulesPracticed,
    };
  }

  function run() {
    childName = cfg.params.child;
    pack = locales.getPack(cfg.params.lang);
    initBlackboard();
    bindPeerListeners();
    warmSessionProgressive().finally(() => {
      setTimeout(act1_welcome, 300);
    });
  }

  return { run, pause, resume, setBlackboard, getSummary };
})();
