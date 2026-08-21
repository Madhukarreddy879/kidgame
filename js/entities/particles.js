/**
 * Rich Particle System: Tire Skid Tracks, Exhaust Smoke, Rainbow Turbo, Confetti, Star Sparkles
 */

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.tireTracks = [];
    this.maxTireTracks = 800;
  }

  addTireTrack(x1, y1, x2, y2, opacity = 0.35, color = '#2b2d42', width = 6) {
    this.tireTracks.push({
      x1, y1, x2, y2,
      opacity,
      color,
      width,
      life: 1.0,
      decay: 0.0008, // Stay visible for a nice long time for cool tire art!
    });

    if (this.tireTracks.length > this.maxTireTracks) {
      this.tireTracks.shift();
    }
  }

  addSmoke(x, y, vx = 0, vy = 0, color = 'rgba(230, 230, 230, 0.7)', size = 8) {
    this.particles.push({
      type: 'smoke',
      x, y,
      vx: vx + (Math.random() - 0.5) * 20,
      vy: vy + (Math.random() - 0.5) * 20,
      size,
      maxSize: size * (2.0 + Math.random()),
      color,
      alpha: 0.7,
      decay: 0.02 + Math.random() * 0.02,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 2,
    });
  }

  addRainbowSparkle(x, y) {
    const rainbowColors = ['#ff007f', '#ffbe0b', '#06d6a0', '#00b4d8', '#8338ec', '#ff0054'];
    const color = rainbowColors[Math.floor(Math.random() * rainbowColors.length)];

    this.particles.push({
      type: 'sparkle',
      x: x + (Math.random() - 0.5) * 12,
      y: y + (Math.random() - 0.5) * 12,
      vx: (Math.random() - 0.5) * 60,
      vy: (Math.random() - 0.5) * 60,
      size: 6 + Math.random() * 6,
      color,
      alpha: 1.0,
      decay: 0.04,
      rotation: Math.random() * Math.PI * 2,
    });
  }

  addStarSparkleBurst(x, y, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 140;
      this.particles.push({
        type: 'star',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 8 + Math.random() * 8,
        color: '#ffbe0b',
        alpha: 1.0,
        decay: 0.025,
        rotation: Math.random() * Math.PI * 2,
      });
    }
  }

  addBalloonPop(x, y, color = '#ff0054', count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 160;
      this.particles.push({
        type: 'shard',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 5 + Math.random() * 6,
        color,
        alpha: 1.0,
        decay: 0.03,
        rotation: Math.random() * Math.PI * 2,
      });
    }
  }

  addConfetti(x, y, count = 40) {
    const colors = ['#ff007f', '#ffbe0b', '#06d6a0', '#00b4d8', '#8338ec', '#fb5607', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const speed = 120 + Math.random() * 260;
      this.particles.push({
        type: 'confetti',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 120,
        size: 8 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1.0,
        decay: 0.015,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 8,
      });
    }
  }

  addSplash(x, y, color = '#38bdf8', count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 90;
      this.particles.push({
        type: 'splash',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 5 + Math.random() * 5,
        color,
        alpha: 0.9,
        decay: 0.035,
      });
    }
  }

  update(dt) {
    // Update tire skid marks
    for (let i = this.tireTracks.length - 1; i >= 0; i--) {
      const track = this.tireTracks[i];
      track.life -= track.decay;
      if (track.life <= 0) {
        this.tireTracks.splice(i, 1);
      }
    }

    // Update active particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.gravity) {
        p.vy += p.gravity * dt;
      }

      if (p.type === 'smoke') {
        p.size += (p.maxSize - p.size) * 0.05;
        p.rotation += p.rotSpeed * dt;
      } else if (p.rotSpeed) {
        p.rotation += p.rotSpeed * dt;
      }

      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  // Draw ground-level elements (tire skid marks) before rendering cars/props
  renderTracks(ctx) {
    ctx.save();
    ctx.lineCap = 'round';
    for (const t of this.tireTracks) {
      ctx.beginPath();
      ctx.strokeStyle = t.color;
      ctx.globalAlpha = t.opacity * t.life;
      ctx.lineWidth = t.width;
      ctx.moveTo(t.x1, t.y1);
      ctx.lineTo(t.x2, t.y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Draw aerial / dynamic particles (smoke, sparkles, confetti)
  renderParticles(ctx) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;

      if (p.type === 'smoke' || p.type === 'splash') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'sparkle' || p.type === 'star') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.beginPath();
        // Draw cute 4-point star sparkle
        const s = p.size;
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(0, 0, s, 0);
        ctx.quadraticCurveTo(0, 0, 0, s);
        ctx.quadraticCurveTo(0, 0, -s, 0);
        ctx.quadraticCurveTo(0, 0, 0, -s);
        ctx.fill();
        ctx.restore();
      } else if (p.type === 'confetti') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      } else if (p.type === 'shard') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.8, p.size);
        ctx.lineTo(-p.size * 0.8, p.size);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }
}
