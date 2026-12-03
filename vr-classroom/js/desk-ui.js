/**
 * 3D Desk Notebook, Blackboard English-Period slides, and Period Clock renderer.
 * Redraws canvases ONLY when state changes (zero per-frame overhead).
 */
window.AuraDeskUI = (function () {
  const NOTE_LINES = [
    '1. Noun: Person, place, thing',
    '2. Example: School, Book',
    '3. Rule: Raise hand, speak softly',
  ];

  function drawNotebook(canvas, state) {
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');

    // Warm ruled notebook paper
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(0, 0, w, h);

    // Spiral / margin border
    ctx.fillStyle = state.hovered ? '#00E676' : '#CBD5E1';
    ctx.fillRect(0, 0, w, 12);
    ctx.fillRect(0, h - 12, w, 12);
    ctx.fillRect(0, 0, 12, h);
    ctx.fillRect(w - 12, 0, 12, h);

    // Pink margin line
    ctx.strokeStyle = '#FDA4AF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(76, 16);
    ctx.lineTo(76, h - 16);
    ctx.stroke();

    // Header
    ctx.fillStyle = '#1E293B';
    ctx.font = '700 28px "Lexend", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('English Notebook', 94, 48);

    // Ruled lines + copied notes
    const copiedCount = state.copiedCount || 0;
    const waitingWrite = !!state.waitingWrite;

    for (let i = 0; i < 3; i++) {
      const y = 112 + i * 74;
      ctx.strokeStyle = '#93C5FD';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(90, y + 12);
      ctx.lineTo(w - 28, y + 12);
      ctx.stroke();

      if (i < copiedCount) {
        ctx.fillStyle = '#0F172A';
        ctx.font = '600 26px "Lexend", system-ui, sans-serif';
        ctx.fillText(NOTE_LINES[i], 96, y);
      } else if (i === copiedCount && waitingWrite) {
        ctx.fillStyle = '#0284C7';
        ctx.font = '600 24px "Lexend", system-ui, sans-serif';
        ctx.fillText('Look here to write line ' + (i + 1) + '...', 96, y);
      } else {
        ctx.fillStyle = '#94A3B8';
        ctx.font = '500 22px "Lexend", system-ui, sans-serif';
        ctx.fillText((i + 1) + '. ________________________', 96, y);
      }
    }

    // Gold Star stamp when teacher checks work
    if (state.checked) {
      ctx.save();
      ctx.translate(w - 92, 68);
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const outer = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const inner = outer + Math.PI / 5;
        if (i === 0) ctx.moveTo(Math.cos(outer) * 34, Math.sin(outer) * 34);
        else ctx.lineTo(Math.cos(outer) * 34, Math.sin(outer) * 34);
        ctx.lineTo(Math.cos(inner) * 15, Math.sin(inner) * 15);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#78350F';
      ctx.font = '700 16px "Lexend", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GREAT!', 0, 52);
      ctx.restore();
    }
  }

  function drawEnglishBlackboard(canvas, slide, extra) {
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1B3328';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5D4037';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, w - 18, h - 18);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F8FAFC';

    if (slide === 'welcome') {
      ctx.font = '700 52px "Lexend", system-ui, sans-serif';
      ctx.fillText('Period 1: English', w / 2, h * 0.36);
      ctx.font = '500 32px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#A7F3D0';
      ctx.fillText('Topic: Nouns & Classroom Rules', w / 2, h * 0.62);
    } else if (slide === 'peers') {
      ctx.font = '700 46px "Lexend", system-ui, sans-serif';
      ctx.fillText('Say Hello to Your Classmates', w / 2, h * 0.36);
      ctx.font = '500 32px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#FDE68A';
      ctx.fillText('Friends greeted: ' + ((extra && extra.count) || 0), w / 2, h * 0.62);
    } else if (slide === 'nouns') {
      ctx.font = '700 44px "Lexend", system-ui, sans-serif';
      ctx.fillText('What is a Noun?', w / 2, h * 0.22);
      ctx.font = '600 34px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#FDE68A';
      ctx.fillText('Person (Teacher)  •  Place (School)  •  Thing (Book)', w / 2, h * 0.50);
      ctx.font = '500 28px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#A7F3D0';
      ctx.fillText('Rule: Raise Hand before speaking', w / 2, h * 0.76);
    } else if (slide === 'copy') {
      const activeIdx = (extra && typeof extra.activeLine === 'number') ? extra.activeLine : 0;
      ctx.font = '700 36px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#A7F3D0';
      ctx.fillText('Copy into your Notebook', w / 2, 58);

      NOTE_LINES.forEach((line, i) => {
        const y = 134 + i * 76;
        if (i === activeIdx) {
          ctx.fillStyle = 'rgba(253, 230, 138, 0.20)';
          ctx.fillRect(72, y - 40, w - 144, 56);
          ctx.strokeStyle = '#FDE68A';
          ctx.lineWidth = 3;
          ctx.strokeRect(72, y - 40, w - 144, 56);
          ctx.fillStyle = '#FEF08A';
        } else if (i < activeIdx) {
          ctx.fillStyle = '#86EFAC';
        } else {
          ctx.fillStyle = '#CBD5E1';
        }
        ctx.font = '600 32px "Lexend", system-ui, sans-serif';
        ctx.fillText(line, w / 2, y);
      });
    } else if (slide === 'breathe') {
      const phase = (extra && extra.phase) || 0.5;
      const radius = 60 + Math.sin(phase * Math.PI) * 50;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.45, radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(125, 211, 252, 0.35)';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#7DD3FC';
      ctx.stroke();

      ctx.font = '700 38px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#E0F2FE';
      ctx.fillText((extra && extra.cue) || 'Breathe Slowly', w / 2, h * 0.85);
    } else if (slide === 'done') {
      ctx.font = '700 52px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#FDE68A';
      ctx.fillText('Period 1 Complete!', w / 2, h * 0.38);
      ctx.font = '500 32px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#A7F3D0';
      ctx.fillText('Gold Star Earned  ★', w / 2, h * 0.64);
    }
  }

  return { NOTE_LINES, drawNotebook, drawEnglishBlackboard };
})();

AFRAME.registerComponent('desk-notebook', {
  schema: {
    copiedCount: { type: 'int', default: 0 },
    waitingWrite: { type: 'boolean', default: false },
    checked: { type: 'boolean', default: false },
  },

  init: function () {
    this.hovered = false;
    this.canvas = document.createElement('canvas');
    this.canvas.width = 640;
    this.canvas.height = 360;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;

    const applyMat = () => {
      const mesh = this.el.getObject3D('mesh');
      if (!mesh) return;
      mesh.material = new THREE.MeshBasicMaterial({ map: this.texture });
    };
    if (this.el.getObject3D('mesh')) applyMat();
    this.el.addEventListener('object3dset', applyMat);

    this.el.addEventListener('mouseenter', () => {
      this.hovered = true;
      this.redraw();
    });
    this.el.addEventListener('mouseleave', () => {
      this.hovered = false;
      this.redraw();
    });
  },

  update: function () {
    if (this.canvas) this.redraw();
  },

  redraw: function () {
    window.AuraDeskUI.drawNotebook(this.canvas, {
      copiedCount: this.data.copiedCount,
      waitingWrite: this.data.waitingWrite,
      checked: this.data.checked,
      hovered: this.hovered,
    });
    this.texture.needsUpdate = true;
  },
});
