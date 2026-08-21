/**
 * Smooth Follow Camera with Dynamic Framing for Large Vehicles and Stunt Shakes
 */

export class Camera {
  constructor(canvas) {
    this.canvas = canvas;
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    
    this.zoom = 0.9;
    this.targetZoom = 0.9;
    this.minZoom = 0.65;
    this.maxZoom = 0.95;

    this.shakeIntensity = 0;
    this.shakeDecay = 0.92;
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
  }

  update(target, dt = 1/60) {
    if (!target) return;

    const speed = Math.hypot(target.vx || 0, target.vy || 0);
    const lookaheadDist = Math.min(speed * 0.42, 170);
    const angle = target.angle || 0;

    this.targetX = target.x + Math.cos(angle) * lookaheadDist;
    this.targetY = target.y + Math.sin(angle) * lookaheadDist;

    const lerpSpeed = 0.08;
    this.x += (this.targetX - this.x) * lerpSpeed;
    this.y += (this.targetY - this.y) * lerpSpeed;

    const speedRatio = Math.min(speed / 650, 1.0);
    this.targetZoom = this.maxZoom - speedRatio * (this.maxZoom - this.minZoom);
    this.zoom += (this.targetZoom - this.zoom) * 0.04;

    if (this.shakeIntensity > 0.05) {
      this.shakeOffsetX = (Math.random() * 2 - 1) * this.shakeIntensity;
      this.shakeOffsetY = (Math.random() * 2 - 1) * this.shakeIntensity;
      this.shakeIntensity *= this.shakeDecay;
    } else {
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
      this.shakeIntensity = 0;
    }
  }

  shake(amount = 14) {
    this.shakeIntensity = Math.min(this.shakeIntensity + amount, 32);
  }

  applyTransform(ctx) {
    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;

    ctx.save();
    ctx.translate(cx + this.shakeOffsetX, cy + this.shakeOffsetY);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }

  restoreTransform(ctx) {
    ctx.restore();
  }

  getViewportBounds(padding = 120) {
    const halfW = (this.canvas.width / (2 * this.zoom)) + padding;
    const halfH = (this.canvas.height / (2 * this.zoom)) + padding;
    return {
      left: this.x - halfW,
      right: this.x + halfW,
      top: this.y - halfH,
      bottom: this.y + halfH,
    };
  }

  worldToScreen(wx, wy) {
    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;
    return {
      x: cx + (wx - this.x) * this.zoom,
      y: cy + (wy - this.y) * this.zoom,
    };
  }

  screenToWorld(sx, sy) {
    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;
    return {
      x: this.x + (sx - cx) / this.zoom,
      y: this.y + (sy - cy) / this.zoom,
    };
  }
}
