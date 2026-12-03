/**
 * 5-Act (~10-Minute) Sensory-Graded Barbershop Scenario State Machine:
 *   Act 1: Arrival at Entrance -> Wave Hello -> Comfort fade to Waiting Sofa
 *   Act 2: Greet calm peer Kabir -> Sit in Barber Chair 01 -> Visible Timer & Cape
 *   Act 3: Water Spray (soft preview -> consent -> mist + haptic stub)
 *   Act 4: Electric Trimmer (preview + softer-sound option) + Scissors (preview + snips)
 *   Act 5: Mirror Reveal -> Feelings check -> Reception Checkout -> Debrief
 */
window.AuraBarberScenario = (function () {
  const cfg = window.AURA_BARBER_CONFIG;
  const locales = window.AURA_BARBER_LOCALES;
  const speech = window.AuraSpeech;
  const sfx = window.AuraBarberAudio;
  const haptics = window.AuraHaptics;

  let pack = null;
  let childName = 'Aarav';
  let paused = false;
  let resumeCallback = null;

  let mirrorCanvas = null;
  let mirrorTexture = null;
  let hudCanvas = null;
  let hudTexture = null;

  let timerRunning = false;
  let timerLeftSec = cfg.haircutTimerTotalSec;
  let timerInterval = null;
  let mirrorState = { stepIndex: 1, totalSteps: 5, mode: 'welcome', timeLeftSec: cfg.haircutTimerTotalSec };

  let capeWorn = false;
  let sensorySteps = 0;
  let chosenFeeling = '';
  let completed = false;
  let trimmerGain = 0.045;

  const toolCache = {};
  const toolBasePos = {};

  function setNpcAction(selector, action, durationMs) {
    const el = document.querySelector(selector);
    if (el && el.components && el.components['barber-animator']) {
      el.components['barber-animator'].setAction(action, durationMs);
    }
  }

  function walkBarber(waypoints, onArrive) {
    const el = document.querySelector('#barber');
    if (el && el.components && el.components['barber-animator']) {
      el.components['barber-animator'].walkTo(waypoints, onArrive);
    } else if (onArrive) {
      onArrive();
    }
  }

  function findToolNode(nodeName) {
    if (toolCache[nodeName]) return toolCache[nodeName];
    const room = document.querySelector('#barbershop-room-entity');
    const root = room && room.getObject3D('mesh');
    if (!root) return null;
    root.traverse((obj) => {
      if (obj.name === nodeName && !toolCache[nodeName]) {
        toolCache[nodeName] = obj;
        toolBasePos[nodeName] = obj.position.clone();
      }
    });
    return toolCache[nodeName] || null;
  }

  function setToolVisible(nodeName, visible) {
    const obj = findToolNode(nodeName);
    if (obj) obj.visible = visible;
  }

  function liftToolNearChair(nodeName, offset) {
    const obj = findToolNode(nodeName);
    if (!obj) return;
    obj.position.set(offset.x, offset.y, offset.z);
  }

  function returnToolToCounter(nodeName) {
    const obj = findToolNode(nodeName);
    const base = toolBasePos[nodeName];
    if (obj && base) obj.position.copy(base);
  }

  function initDisplays() {
    const mirror = document.querySelector('#mirror-ui-screen');
    if (mirror) {
      mirrorCanvas = document.createElement('canvas');
      mirrorCanvas.width = 768;
      mirrorCanvas.height = 832;
      mirrorTexture = new THREE.CanvasTexture(mirrorCanvas);
      mirrorTexture.colorSpace = THREE.SRGBColorSpace;
      const apply = () => {
        const mesh = mirror.getObject3D('mesh');
        if (mesh) mesh.material = new THREE.MeshBasicMaterial({ map: mirrorTexture, transparent: true });
      };
      if (mirror.getObject3D('mesh')) apply();
      mirror.addEventListener('object3dset', apply);
    }

    const hud = document.querySelector('#hud-timer-bar');
    if (hud) {
      hudCanvas = document.createElement('canvas');
      hudCanvas.width = 768;
      hudCanvas.height = 96;
      hudTexture = new THREE.CanvasTexture(hudCanvas);
      hudTexture.colorSpace = THREE.SRGBColorSpace;
      const applyHud = () => {
        const mesh = hud.getObject3D('mesh');
        if (mesh) mesh.material = new THREE.MeshBasicMaterial({ map: hudTexture, transparent: true });
      };
      if (hud.getObject3D('mesh')) applyHud();
      hud.addEventListener('object3dset', applyHud);
    }

    setMirror('welcome', { stepIndex: 1 });
  }

  function redrawDisplays() {
    const payload = Object.assign({}, mirrorState, { timeLeftSec: timerLeftSec });
    if (mirrorCanvas && mirrorTexture) {
      window.AuraBarberUI.drawMirrorSlide(mirrorCanvas, payload);
      mirrorTexture.needsUpdate = true;
    }
    if (hudCanvas && hudTexture) {
      window.AuraBarberUI.drawHudTimer(hudCanvas, payload);
      hudTexture.needsUpdate = true;
    }
  }

  function setMirror(mode, patch) {
    mirrorState = Object.assign({}, mirrorState, patch || {}, { mode });
    redrawDisplays();
  }

  function startHaircutTimer() {
    const hud = document.querySelector('#hud-timer-bar');
    if (hud) hud.setAttribute('visible', 'true');
    timerRunning = true;
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      if (!paused && timerRunning && timerLeftSec > 0) {
        timerLeftSec -= 1;
        redrawDisplays();
      }
    }, 1000);
  }

  function stopHaircutTimer() {
    timerRunning = false;
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function transitionToStation(stationKey, onMoved) {
    const st = cfg.stations[stationKey];
    const rig = document.querySelector('#user-rig');
    const veil = document.querySelector('#transition-veil');
    if (!st || !rig) {
      if (onMoved) onMoved();
      return;
    }
    if (veil) veil.setAttribute('animation', 'property: material.opacity; to: 1; dur: 380; easing: easeInOutQuad');
    setTimeout(() => {
      rig.setAttribute('position', `${st.pos.x} ${st.pos.y} ${st.pos.z}`);
      rig.setAttribute('rotation', `0 ${st.yaw} 0`);
      if (veil) veil.setAttribute('animation', 'property: material.opacity; to: 0; dur: 420; easing: easeInOutQuad');
      setTimeout(() => onMoved && onMoved(), 440);
    }, 400);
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
        fontSize: defs.length === 4 ? 46 : 42,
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

  function say(lineKey, role, onDone, speakerSel) {
    const raw = pack[lineKey];
    const text = locales.format(raw, { child: childName });
    const target = speakerSel || '#barber';

    const run = () => {
      if (paused) {
        resumeCallback = run;
        return;
      }
      setNpcAction(target, 'speak');
      speech.speak({
        text,
        role: role || 'teacher',
        onEnd: () => {
          setNpcAction(target, speakerSel === '#peer-customer' ? 'seatedIdle' : 'lookAtUser', 1200);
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
    const wave1Keys = [
      'act1_welcome', 'act1_afterWave', 'act1_moveToSofa',
      'act2_sofaArrive', 'act2_peerReply', 'act2_inviteChair', 'act2_chairArrive',
    ];
    const wave1 = wave1Keys.map((k) => ({
      text: locales.format(pack[k], { child: childName }),
      role: k === 'act2_peerReply' ? 'peer_male' : 'teacher',
    }));

    const wave2 = [];
    Object.keys(pack).forEach((k) => {
      if (wave1Keys.includes(k)) return;
      wave2.push({
        text: locales.format(pack[k], { child: childName }),
        role: 'teacher',
      });
    });

    await speech.warmAll(wave1);
    speech.warmAll(wave2);
  }

  // ---------------- 5-ACT BARBERSHOP PLOT ----------------

  function act1_arrival() {
    setNpcAction('#barber', 'wave', 2500);
    say('act1_welcome', 'teacher', () => {
      showCards([
        {
          label: locales.UI.cardWave,
          icon: '👋',
          bg: '#0F766E',
          border: '#5EEAD4',
          onSelect: () => {
            setNpcAction('#barber', 'nod', 1500);
            say('act1_afterWave', 'teacher', () => {
              say('act1_moveToSofa', 'teacher', () => {
                showCards([
                  {
                    label: locales.UI.cardSitSofa,
                    icon: '🛋️',
                    bg: '#0288D1',
                    border: '#7DD3FC',
                    onSelect: () => {
                      transitionToStation('waiting', act2_waitingAndChair);
                    },
                  },
                ]);
              });
            });
          },
        },
      ]);
    });
  }

  function act2_waitingAndChair() {
    const peerHit = document.querySelector('#peer-customer-hit');
    const peerTag = document.querySelector('#peer-customer-tag');
    let greeted = false;

    const greetKabir = () => {
      if (paused || greeted) return;
      greeted = true;
      clearCards();
      if (peerHit) {
        peerHit.classList.remove('gazeable');
        peerHit.onclick = null;
      }
      if (peerTag) {
        peerTag.classList.remove('gazeable');
        peerTag.onclick = null;
        peerTag.setAttribute('canvas-card', { label: 'Kabir ✓', bg: '#065F46', border: '#34D399' });
      }
      speech.playChime('select');

      setNpcAction('#peer-customer', 'wave', 2200);
      say('act2_peerReply', 'peer_male', () => {
        setNpcAction('#peer-customer', 'nod', 1500);
        walkBarber([cfg.barber.chairSide], () => {
          say('act2_inviteChair', 'teacher', () => {
            showCards([
              {
                label: locales.UI.cardGoChair,
                icon: '💺',
                bg: '#0F766E',
                border: '#5EEAD4',
                onSelect: () => {
                  transitionToStation('chair1', act2_capeStep);
                },
              },
            ]);
          });
        });
      }, '#peer-customer');
    };

    if (peerHit) {
      peerHit.classList.add('gazeable');
      peerHit.onclick = greetKabir;
    }
    if (peerTag) {
      peerTag.classList.add('gazeable');
      peerTag.onclick = greetKabir;
    }

    say('act2_sofaArrive', 'teacher', () => {
      if (!greeted) {
        showCards([
          {
            label: locales.UI.cardGreetPeer,
            icon: '👋',
            bg: '#0288D1',
            border: '#7DD3FC',
            onSelect: greetKabir,
          },
        ]);
      }
    });
  }

  function act2_capeStep() {
    startHaircutTimer();
    setMirror('welcome', { stepIndex: 1 });
    setNpcAction('#barber', 'pointMirror', 2200);

    const askCape = () => {
      say('act2_capeAsk', 'teacher', () => {
        setNpcAction('#barber', 'offerCape', 3500);
        showCards([
          {
            label: locales.UI.cardCapeYes,
            icon: '🧥',
            bg: '#0F766E',
            border: '#5EEAD4',
            onSelect: putOnCape,
          },
          {
            label: locales.UI.cardCapeAsk,
            bg: '#1E40AF',
            border: '#93C5FD',
            onSelect: () => {
              say('act2_capeExplain', 'teacher', () => {
                showCards([
                  {
                    label: locales.UI.cardCapeYes,
                    icon: '🧥',
                    bg: '#0F766E',
                    border: '#5EEAD4',
                    onSelect: putOnCape,
                  },
                ]);
              });
            },
          },
        ]);
      });
    };

    const putOnCape = () => {
      capeWorn = true;
      setToolVisible(cfg.toolNodes.cape, false);
      const cape = document.querySelector('#draped-cape');
      if (cape) cape.setAttribute('visible', 'true');
      setMirror('cape', { stepIndex: 2 });
      speech.playChime('celebrate');
      setNpcAction('#barber', 'nod', 1800);
      say('act2_capeOn', 'teacher', () => setTimeout(act3_waterSpray, 350));
    };

    say('act2_chairArrive', 'teacher', askCape);
  }

  function act3_waterSpray() {
    setMirror('spray', { stepIndex: 3 });
    liftToolNearChair(cfg.toolNodes.spray, { x: -1.32, y: 1.28, z: -1.15 });

    say('act3_sprayIntro', 'teacher', () => {
      showCards([
        {
          label: locales.UI.cardHearSoft,
          icon: '💧',
          bg: '#0288D1',
          border: '#7DD3FC',
          onSelect: () => {
            sfx.playSpray(450, 0.08);
            haptics.triggerWaterMist({ intensity: 0.25, durationMs: 650, location: 'preview' });
            setTimeout(() => {
              say('act3_sprayPreview', 'teacher', () => {
                showCards([
                  {
                    label: locales.UI.cardReady,
                    icon: '💧',
                    bg: '#0F766E',
                    border: '#5EEAD4',
                    onSelect: () => {
                      sensorySteps += 1;
                      setNpcAction('#barber', 'spray', 4500);
                      sfx.playSpray(600, 0.14);
                      haptics.triggerWaterMist({ intensity: 0.5, durationMs: 1100, location: 'crown' });
                      setTimeout(() => {
                        sfx.playSpray(600, 0.14);
                        haptics.triggerWaterMist({ intensity: 0.5, durationMs: 1100, location: 'sides' });
                      }, 1600);
                      say('act3_sprayDo', 'teacher', () => {
                        returnToolToCounter(cfg.toolNodes.spray);
                        setTimeout(act4_trimmerAndScissors, 400);
                      });
                    },
                  },
                ]);
              });
            }, 650);
          },
        },
      ]);
    });
  }

  function act4_trimmerAndScissors() {
    setMirror('trimmer', { stepIndex: 4 });
    liftToolNearChair(cfg.toolNodes.clipper, { x: -1.30, y: 1.28, z: -1.12 });

    const runTrimmer = () => {
      sensorySteps += 1;
      setNpcAction('#barber', 'trim', 6500);
      sfx.startTrimmer(trimmerGain);
      haptics.triggerTrimmerPulse({ intensity: trimmerGain * 6, durationMs: 800 });

      say('act4_trimActive', 'teacher', () => {
        sfx.stopTrimmer();
        returnToolToCounter(cfg.toolNodes.clipper);

        say('act4_trimCheck', 'teacher', () => {
          showCards([
            {
              label: locales.UI.cardFeelGood,
              icon: '🙂',
              bg: '#0F766E',
              border: '#5EEAD4',
              onSelect: act4_scissors,
            },
            {
              label: locales.UI.cardNeedBreather,
              icon: '🌬️',
              bg: '#92400E',
              border: '#FCD34D',
              onSelect: () => {
                let tick = 0;
                const bTimer = setInterval(() => {
                  const phase = (tick % 40) / 40;
                  setMirror('breathe', { phase, cue: phase < 0.5 ? 'Breathe In...' : 'Breathe Out...' });
                  tick += 1;
                  if (tick > 75) {
                    clearInterval(bTimer);
                    act4_scissors();
                  }
                }, 110);
                say('act4_breatheCue', 'teacher');
              },
            },
          ]);
        });
      });
    };

    say('act4_trimIntro', 'teacher', () => {
      showCards([
        {
          label: locales.UI.cardHearSoft,
          icon: '⚡',
          bg: '#0288D1',
          border: '#7DD3FC',
          onSelect: () => {
            sfx.startTrimmer(0.02);
            setTimeout(() => {
              sfx.stopTrimmer();
              say('act4_trimPreview', 'teacher', () => {
                showCards([
                  {
                    label: locales.UI.cardReady,
                    bg: '#0F766E',
                    border: '#5EEAD4',
                    onSelect: () => { trimmerGain = 0.045; runTrimmer(); },
                  },
                  {
                    label: locales.UI.cardSofter,
                    bg: '#1E40AF',
                    border: '#93C5FD',
                    onSelect: () => { trimmerGain = 0.025; runTrimmer(); },
                  },
                ]);
              });
            }, 2200);
          },
        },
      ]);
    });
  }

  function act4_scissors() {
    setMirror('scissor', { stepIndex: 4 });
    liftToolNearChair(cfg.toolNodes.shears, { x: -1.30, y: 1.28, z: -1.12 });

    say('act4_scissorIntro', 'teacher', () => {
      showCards([
        {
          label: locales.UI.cardHearSoft,
          icon: '✂️',
          bg: '#0288D1',
          border: '#7DD3FC',
          onSelect: () => {
            sfx.playScissorSnips(3, 520, 0.055);
            setTimeout(() => {
              say('act4_scissorPreview', 'teacher', () => {
                showCards([
                  {
                    label: locales.UI.cardReady,
                    icon: '✂️',
                    bg: '#0F766E',
                    border: '#5EEAD4',
                    onSelect: () => {
                      sensorySteps += 1;
                      setNpcAction('#barber', 'scissor', 5500);
                      sfx.playScissorSnips(7, 650, 0.08);
                      say('act4_scissorActive', 'teacher', () => {
                        sfx.stopScissors();
                        returnToolToCounter(cfg.toolNodes.shears);
                        setTimeout(act5_mirrorAndCheckout, 350);
                      });
                    },
                  },
                ]);
              });
            }, 1700);
          },
        },
      ]);
    });
  }

  function act5_mirrorAndCheckout() {
    stopHaircutTimer();
    timerLeftSec = 0;
    setMirror('done', { stepIndex: 5 });
    speech.playChime('celebrate');
    setNpcAction('#barber', 'pointMirror', 2200);
    setNpcAction('#peer-customer', 'celebrate', 3500);

    const afterFeelings = () => {
      const cape = document.querySelector('#draped-cape');
      if (cape) cape.setAttribute('visible', 'false');
      setToolVisible(cfg.toolNodes.cape, true);

      const hud = document.querySelector('#hud-timer-bar');
      if (hud) hud.setAttribute('visible', 'false');

      say('act5_good', 'teacher', () => {
        showCards([
          {
            label: locales.UI.cardWalkCounter,
            icon: '🚶',
            bg: '#0288D1',
            border: '#7DD3FC',
            onSelect: () => {
              walkBarber([cfg.barber.receptionDesk]);
              transitionToStation('reception', () => {
                completed = true;
                say('act5_reception', 'teacher', () => {
                  showCards([
                    {
                      label: locales.UI.cardSayBye,
                      icon: '🙏',
                      bg: '#0F766E',
                      border: '#5EEAD4',
                      onSelect: () => {
                        setNpcAction('#barber', 'wave', 2500);
                        speech.playChime('celebrate');
                        say('act5_bye', 'teacher', () => {
                          showCards([
                            {
                              label: locales.UI.cardFinish,
                              icon: '⭐',
                              bg: '#B45309',
                              border: '#FCD34D',
                              onSelect: () => window.AuraControls.exitToDebrief(),
                            },
                          ]);
                        });
                      },
                    },
                  ]);
                });
              });
            },
          },
        ]);
      });
    };

    say('act5_mirrorReveal', 'teacher', () => {
      say('act5_feelings', 'teacher', () => {
        showCards([
          { label: locales.UI.feelHappy, icon: '😄', bg: '#065F46', border: '#34D399', onSelect: () => { chosenFeeling = 'happy'; afterFeelings(); } },
          { label: locales.UI.feelOkay,  icon: '🙂', bg: '#1E40AF', border: '#93C5FD', onSelect: () => { chosenFeeling = 'okay'; afterFeelings(); } },
          { label: locales.UI.feelBreak, icon: '😐', bg: '#92400E', border: '#FCD34D', onSelect: () => { chosenFeeling = 'unsure'; afterFeelings(); } },
          { label: locales.UI.feelLoud,  icon: '😣', bg: '#991B1B', border: '#FCA5A5', onSelect: () => { chosenFeeling = 'uncomfortable'; afterFeelings(); } },
        ]);
      });
    });
  }

  function pause() {
    paused = true;
    speech.pause();
    sfx.stopAll();
  }

  function resume() {
    paused = false;
    speech.resume();
    redrawDisplays();
    if (resumeCallback) {
      const cb = resumeCallback;
      resumeCallback = null;
      cb();
    }
  }

  function getSummary() {
    return {
      completed,
      feeling: chosenFeeling,
      capeWorn,
      sensorySteps,
    };
  }

  function run() {
    childName = cfg.params.child;
    pack = locales.getPack(cfg.params.lang);
    initDisplays();
    warmSessionProgressive().finally(() => {
      setTimeout(act1_arrival, 350);
    });
  }

  return { run, pause, resume, setMirror, getSummary };
})();
