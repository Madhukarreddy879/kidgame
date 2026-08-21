/**
 * Interactive Collectibles & World Props: Stars, Balloons, Boost Pads, Ramps, Bouncy Mushrooms, Animal Friends
 */

import { sounds } from '../engine/audio.js';

export class CollectibleManager {
  constructor(particles) {
    this.particles = particles;
    this.items = [];
    this.animalFriends = [];
  }

  clear() {
    this.items = [];
    this.animalFriends = [];
  }

  addItem(item) {
    this.items.push(item);
  }

  addAnimalFriend(friend) {
    this.animalFriends.push(friend);
  }

  update(dt, car, onEvent) {
    const carX = car.x;
    const carY = car.y;

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.time = (item.time || 0) + dt;

      // Distance to car
      const dx = carX - item.x;
      const dy = carY - item.y;
      const dist = Math.hypot(dx, dy);

      // Collision radius
      const collisionDist = (item.radius || 30) + (car.radius || 24);

      if (dist < collisionDist) {
        if (item.type === 'star') {
          sounds.playStarPickup();
          this.particles.addStarSparkleBurst(item.x, item.y, 14);
          this.items.splice(i, 1);
          if (onEvent) onEvent('star_collected', item);
          continue;
        } else if (item.type === 'balloon') {
          sounds.playBalloonPop();
          this.particles.addBalloonPop(item.x, item.y, item.color || '#ff0054', 16);
          this.items.splice(i, 1);
          if (onEvent) onEvent('balloon_popped', item);
          continue;
        } else if (item.type === 'boost_pad') {
          if (!item.cooldown || item.cooldown <= 0) {
            car.applyBoost(1.8, 1.2);
            sounds.playTurbo();
            this.particles.addConfetti(item.x, item.y, 12);
            item.cooldown = 1.0;
            if (onEvent) onEvent('boost_activated', item);
          }
        } else if (item.type === 'ramp') {
          if (car.speed > 80 && !car.isAirborne) {
            car.launchJump(item.angle || car.angle, item.jumpPower || 1.2);
            sounds.playBounce();
            this.particles.addConfetti(item.x, item.y, 10);
            if (onEvent) onEvent('ramp_jumped', item);
          }
        } else if (item.type === 'bouncy_mushroom') {
          if (!item.cooldown || item.cooldown <= 0) {
            car.launchJump(car.angle, 1.5);
            sounds.playBounce();
            this.particles.addStarSparkleBurst(item.x, item.y, 18);
            item.bounceAnim = 1.0;
            item.cooldown = 0.8;
            if (onEvent) onEvent('mushroom_bounced', item);
          }
        } else if (item.type === 'lost_pet') {
          if (!car.carriedPet) {
            car.carriedPet = item;
            sounds.playAnimalCheer();
            this.particles.addStarSparkleBurst(item.x, item.y, 16);
            this.items.splice(i, 1);
            if (onEvent) onEvent('pet_rescued', item);
            continue;
          }
        } else if (item.type === 'mud_puddle') {
          car.applyMudSplatter();
          this.particles.addSplash(car.x, car.y, '#7f5539', 6);
        }
      }

      if (item.cooldown > 0) item.cooldown -= dt;
      if (item.bounceAnim > 0) item.bounceAnim -= dt * 3;
    }

    // Update Animal Friends
    for (const friend of this.animalFriends) {
      friend.time = (friend.time || 0) + dt;
      const dx = carX - friend.x;
      const dy = carY - friend.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 80) {
        if (onEvent) onEvent('near_animal', friend);
      }
    }
  }

  render(ctx, bounds) {
    ctx.save();

    for (const item of this.items) {
      // Cull items outside viewport bounds
      if (bounds && (item.x < bounds.left - 60 || item.x > bounds.right + 60 ||
                     item.y < bounds.top - 60 || item.y > bounds.bottom + 60)) {
        continue;
      }

      const t = item.time || 0;

      if (item.type === 'star') {
        // Floating glowing star
        const floatY = Math.sin(t * 4) * 6;
        const scale = 1.0 + Math.sin(t * 6) * 0.1;
        ctx.save();
        ctx.translate(item.x, item.y + floatY);
        ctx.scale(scale, scale);
        ctx.rotate(t * 1.5);

        // Star glow
        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#ffbe0b';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2.5;

        // Draw 5-pointed star
        this.drawStar(ctx, 0, 0, 5, 20, 10);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (item.type === 'balloon') {
        // Bobbing balloon with string
        const bobY = Math.sin(t * 3 + (item.x % 10)) * 8;
        const swayAngle = Math.sin(t * 2.5) * 0.15;
        ctx.save();
        ctx.translate(item.x, item.y + bobY);
        ctx.rotate(swayAngle);

        // Balloon string
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 2;
        ctx.moveTo(0, 14);
        ctx.quadraticCurveTo(6, 28, 0, 42);
        ctx.stroke();

        // Balloon Body
        ctx.fillStyle = item.color || '#ff007f';
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 20, 0, 0, Math.PI * 2);
        ctx.fill();

        // Balloon Highlight
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.ellipse(-5, -6, 5, 8, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();

        // Balloon knot
        ctx.fillStyle = item.color || '#ff007f';
        ctx.beginPath();
        ctx.moveTo(-3, 18);
        ctx.lineTo(3, 18);
        ctx.lineTo(0, 22);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      } else if (item.type === 'boost_pad') {
        // Glowing animated road booster arrows
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(item.angle || 0);

        ctx.fillStyle = '#1e1b4b';
        ctx.strokeStyle = '#06d6a0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-25, -35, 50, 70, 8);
        ctx.fill();
        ctx.stroke();

        // Animated neon chevrons
        const phase = (t * 8) % 3;
        for (let c = 0; c < 3; c++) {
          const alpha = ((c - phase + 3) % 3) / 3;
          ctx.strokeStyle = `rgba(6, 214, 160, ${0.3 + alpha * 0.7})`;
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          const yOff = -15 + c * 16;
          ctx.moveTo(-16, yOff + 8);
          ctx.lineTo(0, yOff - 6);
          ctx.lineTo(16, yOff + 8);
          ctx.stroke();
        }
        ctx.restore();
      } else if (item.type === 'ramp') {
        // Stunt Launch Ramp
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(item.angle || 0);

        // Ramp Base
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-30, -40, 60, 80, 10);
        ctx.fill();
        ctx.stroke();

        // Rainbow / Hazard stripes
        ctx.fillStyle = '#d97706';
        for (let s = -25; s < 35; s += 20) {
          ctx.fillRect(-26, s, 52, 10);
        }

        // Jump arrow icon
        ctx.fillStyle = '#ffffff';
        ctx.font = '22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡', 0, 0);

        ctx.restore();
      } else if (item.type === 'bouncy_mushroom') {
        // Big cute bounce mushroom
        const bounceScale = 1.0 + (item.bounceAnim || 0) * 0.4;
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.scale(bounceScale, bounceScale);

        // Stem
        ctx.fillStyle = '#fdf0d5';
        ctx.beginPath();
        ctx.roundRect(-10, -5, 20, 26, 6);
        ctx.fill();

        // Cap
        ctx.fillStyle = item.color || '#ff477e';
        ctx.beginPath();
        ctx.arc(0, -5, 26, Math.PI, 0);
        ctx.closePath();
        ctx.fill();

        // White Polka Dots
        ctx.fillStyle = '#ffffff';
        [[-12, -15, 5], [0, -22, 6], [12, -15, 5], [-4, -10, 4], [8, -9, 4]].forEach(([dx, dy, r]) => {
          ctx.beginPath();
          ctx.arc(dx, dy, r, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.restore();
      } else if (item.type === 'lost_pet') {
        // Cute wandering puppy/kitten
        const jumpY = Math.abs(Math.sin(t * 5)) * 8;
        ctx.save();
        ctx.translate(item.x, item.y - jumpY);
        ctx.font = '32px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.petEmoji || '🐶', 0, 0);

        // Help bubble
        ctx.font = '16px sans-serif';
        ctx.fillText('💖', 16, -18);
        ctx.restore();
      } else if (item.type === 'mud_puddle') {
        // Mud Puddle
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.fillStyle = 'rgba(127, 85, 57, 0.65)';
        ctx.beginPath();
        ctx.ellipse(0, 0, item.radius || 35, (item.radius || 35) * 0.7, item.rotation || 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Render Animal Friends
    for (const friend of this.animalFriends) {
      if (bounds && (friend.x < bounds.left - 80 || friend.x > bounds.right + 80 ||
                     friend.y < bounds.top - 80 || friend.y > bounds.bottom + 80)) {
        continue;
      }
      const t = friend.time || 0;
      const danceY = Math.abs(Math.sin(t * 3.5)) * 6;

      ctx.save();
      ctx.translate(friend.x, friend.y - danceY);

      // Animal body (large emoji or friendly vector avatar)
      ctx.font = '40px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(friend.emoji || '🐻', 0, 0);

      // Cute Request or Thank You speech bubble
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-24, -46, 48, 28, 8);
      ctx.fill();
      ctx.stroke();

      // Desired treat icon inside bubble
      ctx.font = '18px sans-serif';
      ctx.fillText(friend.wantsEmoji || '🍦', 0, -32);

      // Speech bubble pointer
      ctx.beginPath();
      ctx.fillStyle = '#ffffff';
      ctx.moveTo(-5, -18);
      ctx.lineTo(5, -18);
      ctx.lineTo(0, -12);
      ctx.fill();

      // Animal name tag
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 12px "Fredoka", sans-serif';
      ctx.fillText(friend.name || 'Friend', 0, 28);

      ctx.restore();
    }

    ctx.restore();
  }

  drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
    let rot = (Math.PI / 2) * 3;
    let x = cx;
    let y = cy;
    let step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
  }
}
