/**
 * Rich Particle System: Tire Skid & Rainbow Paint Tracks, Exhaust Smoke, Confetti, Soap Bubbles, Fireworks
 */

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.tireTracks = [];
    this.maxTireTracks = 1200;
  }

  addTireTrack(x1, y1, x2, y2, opacity = 0.35, color = '#2b2d42', width = 9) {
    this.tireTracks.push({
      x1, y1, x2, y2,
      opacity,
      color,
      width,
      life: 1.0,
      decay: 0.0004, // Very long decay so kid drawings stay on ground nicely!
    });

    if (this.tireTracks.length > this.maxTireTracks) {
      this.tireTracks.shift();
    }
  }

  addRainbowPaintTrack(x1, y1, x2, y2, color = '#ff007f', width = 14) {
    this.tireTracks.push({
      x1, y1, x2, y2,
      opacity: 0.85,
      color,
      width,
      life: 1.0,
      decay: 0.0001, // Paint tracks stay on screen for a super long time!
    });

    if (this.tireTracks.length > this.maxTireTracks) {
      this.tireTracks.shift();
    }
  }

  addSmoke(x, y, vx = 0, vy = 0, color = 'rgba(230, 230, 230, 0.7)', size = 12) {
    this.particles.push({
      type: 'smoke',
      x, y,
      vx: vx + (Math.random() - 0.5) * 30,
      vy: vy + (Math.random() - 0.5) * 30,
      size,
      maxSize: size * (2.2 + Math.random()),
      color,
      alpha: 0.75,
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
      x: x + (Math.random() - 0.5) * 20,
      y: y + (Math.random() - 0.5) * 20,
      vx: (Math.random() - 0.5) * 80,
      vy: (Math.random() - 0.5) * 80,
      size: 9 + Math.random() * 9,
      color,
      alpha: 1.0,
      decay: 0.035,
      rotation: Math.random() * Math.PI * 2,
    });
  }

  addStarSparkleBurst(x, y, count = 16) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 70 + Math.random() * 160;
      this.particles.push({
        type: 'star',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 11 + Math.random() * 10,
        color: '#ffbe0b',
        alpha: 1.0,
        decay: 0.022,
        rotation: Math.random() * Math.PI * 2,
      });
    }
  }

  addSoapBubbles(x, y, count = 18) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 90;
      this.particles.push({
        type: 'bubble',
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 8 + Math.random() * 14,
        color: '#bae6fd',
        alpha: 0.85,
        decay: 0.018,
      });
    }
  }

  addBalloonPop(x, y, color = '#ff0054', count = 18) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 90 + Math.random() * 180;
      this.particles.push({
        type: 'shard',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 7 + Math.random() * 8,
        color,
        alpha: 1.0,
        decay: 0.028,
        rotation: Math.random() * Math.PI * 2,
      });
    }
  }

  addConfetti(x, y, count = 50) {
    const colors = ['#ff007f', '#ffbe0b', '#06d6a0', '#00b4d8', '#8338ec', '#fb5607', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const speed = 140 + Math.random() * 320;
      this.particles.push({
        type: 'confetti',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 140,
        size: 11 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1.0,
        decay: 0.012,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 8,
      });
    }
  }

  addFireworks(x, y, count = 70) {
    const colors = ['#ff0054', '#ffbe0b', '#00f5d4', '#7b2cbf', '#fee440', '#00bbf9'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 100 + Math.random() * 350;
      this.particles.push({
        type: 'firework',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 80,
        size: 6 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1.0,
        decay: 0.016,
      });
    }
  }

  addSplash(x, y, color = '#38bdf8', count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 50 + Math.random() * 110;
      this.particles.push({
        type: 'splash',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 7 + Math.random() * 7,
        color,
        alpha: 0.9,
        decay: 0.03,
      });
    }
  }

  update(dt) {
    // Update tire & paint tracks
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
        p.size += (p.maxSize - p.size) * 0.06;
        p.rotation += p.rotSpeed * dt;
      } else if (p.type === 'bubble') {
        p.size += Math.sin(p.alpha * 10) * 0.2;
      } else if (p.rotSpeed) {
        p.rotation += p.rotSpeed * dt;
      }

      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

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

  renderParticles(ctx) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;

      if (p.type === 'smoke' || p.type === 'splash' || p.type === 'firework') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'bubble') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Bubble shine
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-p.size * 0.35, -p.size * 0.35, p.size * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.type === 'sparkle' || p.type === 'star') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.beginPath();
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
