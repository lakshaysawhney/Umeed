/**
 * Stereo-safe 3D Canvas UI renderer for Barbershop VR:
 *   - `canvas-card` component (buttons, nameplates, reception sign)
 *   - Stylized `Mirror_01` Canvas UI (step visual + calm 5-step timer bar)
 *   - Seat-anchored `#hud-timer-bar` mirror so remaining time is always visible
 */
window.AuraBarberUI = (function () {
  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function formatTimeLeft(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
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

  function drawMirrorSlide(canvas, state) {
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    const stepIndex = state.stepIndex || 1; // 1..5
    const totalSteps = state.totalSteps || 5;
    const timeLeftSec = typeof state.timeLeftSec === 'number' ? state.timeLeftSec : 360;
    const mode = state.mode || 'welcome';

    // Keep the center of Mirror_01 transparent so the mirror glass & reflection stay visible!
    const padX = 36;
    const barW = w - padX * 2;
    const segGap = 10;
    const segW = (barW - segGap * (totalSteps - 1)) / totalSteps;

    // Subtle outer mirror border only
    drawRoundedRect(ctx, 10, 10, w - 20, h - 20, 32);
    ctx.lineWidth = 8;
    ctx.strokeStyle = mode === 'spray' ? 'rgba(56, 189, 248, 0.85)' : 'rgba(100, 116, 139, 0.45)';
    ctx.stroke();

    // Top compact Timer & 5-Step Progress header
    drawRoundedRect(ctx, 22, 22, w - 44, 96, 22);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '700 26px "Lexend", system-ui, sans-serif';
    ctx.fillText(`Step ${stepIndex} of ${totalSteps}`, padX, 56);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#7DD3FC';
    ctx.fillText(`~${formatTimeLeft(timeLeftSec)} left`, w - padX, 56);

    for (let i = 0; i < totalSteps; i++) {
      const sx = padX + i * (segW + segGap);
      drawRoundedRect(ctx, sx, 76, segW, 16, 8);
      if (i + 1 < stepIndex) ctx.fillStyle = '#10B981';
      else if (i + 1 === stepIndex) ctx.fillStyle = '#38BDF8';
      else ctx.fillStyle = '#334155';
      ctx.fill();
    }

    // Center breathing circle ONLY during Pause / Calming Breather
    ctx.textAlign = 'center';
    if (mode === 'breathe') {
      drawRoundedRect(ctx, 18, 132, w - 36, h - 150, 28);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.fill();

      const phase = state.phase || 0.5;
      const radius = 65 + Math.sin(phase * Math.PI) * 55;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.54, radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(125, 211, 252, 0.30)';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#7DD3FC';
      ctx.stroke();

      ctx.fillStyle = '#E0F2FE';
      ctx.font = '700 40px "Lexend", system-ui, sans-serif';
      ctx.fillText(state.cue || 'Breathe Slowly', w / 2, h * 0.85);
      return;
    }

    const visuals = {
      welcome: { icon: '💈', title: 'Calm Haircut Chair', sub: 'You are safe and in control' },
      cape:    { icon: '🧥', title: 'Protective Cape On', sub: 'Keeps hair off your shirt' },
      spray:   { icon: '💧', title: 'Cool Water Mist', sub: 'Gentle spray on your hair' },
      trimmer: { icon: '⚡', title: 'Gentle Trimmer', sub: 'Soft steady buzz along sides' },
      scissor: { icon: '✂️', title: 'Neat Scissor Snips', sub: 'Snip, snip — almost done!' },
      done:    { icon: '⭐', title: 'Fresh Neat Haircut!', sub: 'You stayed calm and seated' },
    };
    const v = visuals[mode] || visuals.welcome;

    // Bottom compact status card so the middle of the mirror stays clear
    drawRoundedRect(ctx, 22, h - 168, w - 44, 144, 24);
    ctx.fillStyle = mode === 'spray' ? 'rgba(12, 36, 56, 0.84)' : 'rgba(15, 23, 42, 0.82)';
    ctx.fill();

    ctx.font = '56px system-ui, sans-serif';
    ctx.fillText(v.icon, 92, h - 94);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 36px "Lexend", system-ui, sans-serif';
    ctx.fillText(state.title || v.title, 152, h - 114);

    ctx.fillStyle = '#A7F3D0';
    ctx.font = '500 24px "Lexend", system-ui, sans-serif';
    ctx.fillText(state.sub || v.sub, 152, h - 66);
  }

  function drawHudTimer(canvas, state) {
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    const stepIndex = state.stepIndex || 1;
    const totalSteps = state.totalSteps || 5;
    const timeLeftSec = typeof state.timeLeftSec === 'number' ? state.timeLeftSec : 360;
    const pct = Math.max(0.04, Math.min(1, stepIndex / totalSteps));

    drawRoundedRect(ctx, 4, 4, w - 8, h - 8, 22);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#38BDF8';
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 26px "Lexend", system-ui, sans-serif';
    ctx.fillText(`Haircut: Step ${stepIndex}/${totalSteps}`, 24, 34);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#7DD3FC';
    ctx.fillText(`~${formatTimeLeft(timeLeftSec)} left`, w - 24, 34);

    const barX = 24;
    const barY = 50;
    const barW = w - 48;
    drawRoundedRect(ctx, barX, barY, barW, 14, 7);
    ctx.fillStyle = '#334155';
    ctx.fill();

    drawRoundedRect(ctx, barX, barY, Math.max(20, barW * pct), 14, 7);
    ctx.fillStyle = stepIndex >= totalSteps ? '#10B981' : '#38BDF8';
    ctx.fill();
  }

  return { drawCard, drawMirrorSlide, drawHudTimer };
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
    window.AuraBarberUI.drawCard(this.canvas, {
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
