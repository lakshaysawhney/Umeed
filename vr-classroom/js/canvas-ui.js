/**
 * Stereo-safe 3D Canvas UI renderer for A-Frame.
 * Renders crisp rounded cards, minimal desk buttons, peer nameplates,
 * and visual blackboard slides (no subtitles).
 */
window.AuraCanvasUI = (function () {
  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCard(canvas, opts) {
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    const bg = opts.bg || '#1E293B';
    const border = opts.hovered ? '#00E676' : (opts.border || '#475569');
    const textColor = opts.color || '#FFFFFF';

    drawRoundedRect(ctx, 8, 8, w - 16, h - 16, 28);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = opts.hovered ? 10 : 6;
    ctx.strokeStyle = border;
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (opts.icon) {
      ctx.font = `600 ${Math.round(h * 0.28)}px system-ui, sans-serif`;
      ctx.fillText(opts.icon, w / 2, h * 0.36);
      ctx.font = `700 ${Math.round(h * 0.17)}px "Lexend", system-ui, sans-serif`;
      ctx.fillText(opts.label || '', w / 2, h * 0.72);
    } else {
      const fontSize = opts.fontSize || Math.round(h * 0.22);
      ctx.font = `700 ${fontSize}px "Lexend", system-ui, sans-serif`;
      const words = (opts.label || '').split(' ');
      if (words.length <= 2 || (opts.label || '').length <= 14) {
        ctx.fillText(opts.label || '', w / 2, h / 2);
      } else {
        const mid = Math.ceil(words.length / 2);
        ctx.fillText(words.slice(0, mid).join(' '), w / 2, h * 0.38);
        ctx.fillText(words.slice(mid).join(' '), w / 2, h * 0.65);
      }
    }
  }

  function drawBlackboard(canvas, slide, extra) {
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');

    // Calm dark slate chalkboard
    ctx.fillStyle = '#1B3328';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5D4037';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, w - 18, h - 18);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F8FAFC';

    if (slide === 'welcome') {
      ctx.font = '700 54px "Lexend", system-ui, sans-serif';
      ctx.fillText('Welcome to Class', w / 2, h * 0.38);
      ctx.font = '500 34px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#A7F3D0';
      ctx.fillText('Today: Friends & Solar System', w / 2, h * 0.62);
    } else if (slide === 'peers') {
      ctx.font = '700 48px "Lexend", system-ui, sans-serif';
      ctx.fillText('Say Hello to Your Classmates', w / 2, h * 0.36);
      ctx.font = '500 32px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#FDE68A';
      const count = (extra && extra.count) || 0;
      ctx.fillText(`Friends greeted: ${count}`, w / 2, h * 0.62);
    } else if (slide === 'solar') {
      ctx.font = '700 44px "Lexend", system-ui, sans-serif';
      ctx.fillText('The Solar System', w / 2, h * 0.22);

      // Mars (Red Planet)
      ctx.beginPath();
      ctx.arc(w * 0.33, h * 0.56, 72, 0, Math.PI * 2);
      ctx.fillStyle = '#E05A47';
      ctx.fill();
      ctx.font = '600 32px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('Mars', w * 0.33, h * 0.84);

      // Jupiter
      ctx.beginPath();
      ctx.arc(w * 0.67, h * 0.56, 88, 0, Math.PI * 2);
      ctx.fillStyle = '#D9A066';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('Jupiter', w * 0.67, h * 0.84);
    } else if (slide === 'rules') {
      ctx.font = '700 48px "Lexend", system-ui, sans-serif';
      ctx.fillText('Calm Classroom', w / 2, h * 0.35);
      ctx.font = '500 36px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#A7F3D0';
      ctx.fillText('1. Raise Hand   2. Take Turns', w / 2, h * 0.62);
    } else if (slide === 'breathe') {
      const phase = (extra && extra.phase) || 0.5;
      const radius = 65 + Math.sin(phase * Math.PI) * 55;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.48, radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(125, 211, 252, 0.35)';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#7DD3FC';
      ctx.stroke();

      ctx.font = '700 40px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#E0F2FE';
      ctx.fillText((extra && extra.cue) || 'Breathe Slowly', w / 2, h * 0.86);
    } else if (slide === 'done') {
      ctx.font = '700 54px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#FDE68A';
      ctx.fillText('Great Job Today!', w / 2, h * 0.38);
      ctx.font = '500 34px "Lexend", system-ui, sans-serif';
      ctx.fillStyle = '#A7F3D0';
      ctx.fillText('Class Complete', w / 2, h * 0.62);
    }
  }

  return { drawCard, drawBlackboard };
})();

AFRAME.registerComponent('canvas-card', {
  schema: {
    label: { type: 'string', default: '' },
    icon: { type: 'string', default: '' },
    bg: { type: 'string', default: '#1E293B' },
    border: { type: 'string', default: '#475569' },
    color: { type: 'string', default: '#FFFFFF' },
    widthPx: { type: 'int', default: 512 },
    heightPx: { type: 'int', default: 256 },
    fontSize: { type: 'int', default: 0 },
  },

  init: function () {
    this.hovered = false;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.data.widthPx;
    this.canvas.height = this.data.heightPx;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;

    const applyMat = () => {
      const mesh = this.el.getObject3D('mesh');
      if (!mesh) return;
      mesh.material = new THREE.MeshBasicMaterial({
        map: this.texture,
        transparent: true,
      });
    };

    if (this.el.getObject3D('mesh')) applyMat();
    this.el.addEventListener('object3dset', applyMat);

    this.el.addEventListener('mouseenter', () => {
      this.hovered = true;
      this.el.setAttribute('scale', '1.05 1.05 1.05');
      this.redraw();
    });
    this.el.addEventListener('mouseleave', () => {
      this.hovered = false;
      this.el.setAttribute('scale', '1 1 1');
      this.redraw();
    });
  },

  update: function () {
    if (!this.canvas) return;
    this.redraw();
  },

  redraw: function () {
    window.AuraCanvasUI.drawCard(this.canvas, {
      label: this.data.label,
      icon: this.data.icon,
      bg: this.data.bg,
      border: this.data.border,
      color: this.data.color,
      fontSize: this.data.fontSize || undefined,
      hovered: this.hovered,
    });
    this.texture.needsUpdate = true;
  },
});
