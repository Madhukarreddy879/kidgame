/**
 * Interactive Collectibles & World Props: Stars, Balloons, Boost Pads, Ramps, Bouncy Mushrooms, 
 * Interactive Soccer Balls, Goal Nets, Rainbow Rings, Car Wash & Animal Friends
 */

import { sounds } from '../engine/audio.js';

export class CollectibleManager {
  constructor(particles) {
    this.particles = particles;
    this.items = [];
    this.animalFriends = [];
    this.soccerBalls = [];
    this.goals = [];
  }

  clear() {
    this.items = [];
    this.animalFriends = [];
    this.soccerBalls = [];
    this.goals = [];
  }

  addItem(item) {
    if (item.type === 'soccer_ball') {
      this.soccerBalls.push(item);
    } else if (item.type === 'soccer_goal') {
      this.goals.push(item);
    } else {
      this.items.push(item);
    }
  }

  addAnimalFriend(friend) {
    this.animalFriends.push(friend);
  }

  update(dt, car, onEvent) {
    const carX = car.x;
    const carY = car.y;

    // 1. Star Magnet logic
    if (car.magnetTimer > 0) {
      for (const item of this.items) {
        if (item.type === 'star') {
          const dx = carX - item.x;
          const dy = carY - item.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 400) {
            const pullSpeed = 450;
            item.x += (dx / dist) * pullSpeed * dt;
            item.y += (dy / dist) * pullSpeed * dt;
          }
        }
      }
    }

    // 2. Regular Items Collision & Updates
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.time = (item.time || 0) + dt;

      const dx = carX - item.x;
      const dy = carY - item.y;
      const dist = Math.hypot(dx, dy);
      const collisionDist = (item.radius || 35) + (car.radius || 40);

      if (dist < collisionDist) {
        if (item.type === 'star') {
          sounds.playStarPickup();
          this.particles.addStarSparkleBurst(item.x, item.y, 16);
          this.items.splice(i, 1);
          if (onEvent) onEvent('star_collected', item);
          continue;
        } else if (item.type === 'balloon') {
          sounds.playBalloonPop();
          this.particles.addBalloonPop(item.x, item.y, item.color || '#ff0054', 18);
          this.items.splice(i, 1);
          if (onEvent) onEvent('balloon_popped', item);
          continue;
        } else if (item.type === 'boost_pad') {
          if (!item.cooldown || item.cooldown <= 0) {
            car.applyBoost(1.8, 1.4);
            sounds.playTurbo();
            this.particles.addConfetti(item.x, item.y, 16);
            item.cooldown = 1.0;
            if (onEvent) onEvent('boost_activated', item);
          }
        } else if (item.type === 'ramp') {
          if (car.speed > 70 && !car.isAirborne) {
            car.launchJump(item.angle || car.angle, item.jumpPower || 1.3);
            sounds.playBounce();
            this.particles.addConfetti(item.x, item.y, 14);
            if (onEvent) onEvent('ramp_jumped', item);
          }
        } else if (item.type === 'rainbow_ring') {
          if (!item.cooldown || item.cooldown <= 0) {
            sounds.playRingPass();
            this.particles.addConfetti(item.x, item.y, 25);
            this.particles.addStarSparkleBurst(item.x, item.y, 20);
            item.cooldown = 1.5;
            if (onEvent) onEvent('ring_passed', item);
          }
        } else if (item.type === 'bouncy_mushroom') {
          if (!item.cooldown || item.cooldown <= 0) {
            car.launchJump(car.angle, 1.5);
            sounds.playBounce();
            this.particles.addStarSparkleBurst(item.x, item.y, 20);
            item.bounceAnim = 1.0;
            item.cooldown = 0.8;
            if (onEvent) onEvent('mushroom_bounced', item);
          }
        } else if (item.type === 'star_magnet') {
          sounds.playTurbo();
          car.magnetTimer = 12.0;
          this.particles.addStarSparkleBurst(item.x, item.y, 22);
          this.items.splice(i, 1);
          if (onEvent) onEvent('magnet_collected', item);
          continue;
        } else if (item.type === 'car_wash') {
          if (car.mudTimer > 0) {
            car.cleanCar();
            this.particles.addSoapBubbles(car.x, car.y, 24);
            if (onEvent) onEvent('car_washed', item);
          }
        } else if (item.type === 'lost_pet') {
          if (!car.carriedPet) {
            car.carriedPet = item;
            sounds.playAnimalCheer();
            this.particles.addStarSparkleBurst(item.x, item.y, 20);
            this.items.splice(i, 1);
            if (onEvent) onEvent('pet_rescued', item);
            continue;
          }
        } else if (item.type === 'mud_puddle') {
          car.applyMudSplatter();
          this.particles.addSplash(car.x, car.y, '#7f5539', 8);
        }
      }

      if (item.cooldown > 0) item.cooldown -= dt;
      if (item.bounceAnim > 0) item.bounceAnim -= dt * 3;
    }

    // 3. Soccer Balls Physics & Kicking
    for (const ball of this.soccerBalls) {
      ball.time = (ball.time || 0) + dt;
      ball.vx = (ball.vx || 0) * 0.985;
      ball.vy = (ball.vy || 0) * 0.985;

      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.rotation = (ball.rotation || 0) + (Math.hypot(ball.vx, ball.vy) * 0.008);

      // Car collision / kick
      const dx = ball.x - carX;
      const dy = ball.y - carY;
      const dist = Math.hypot(dx, dy);
      const ballRadius = ball.radius || 32;
      const hitRadius = ballRadius + car.radius;

      if (dist < hitRadius && dist > 1) {
        const overlap = hitRadius - dist;
        const nx = dx / dist;
        const ny = dy / dist;

        // Push ball out of car
        ball.x += nx * overlap;
        ball.y += ny * overlap;

        // Transfer car velocity
        const kickPower = Math.max(180, Math.hypot(car.vx, car.vy) * 1.35);
        ball.vx = nx * kickPower;
        ball.vy = ny * kickPower;

        sounds.playBallKick();
        this.particles.addStarSparkleBurst(ball.x, ball.y, 8);
      }

      // Check Goal Scoring
      for (const goal of this.goals) {
        if (!goal.cooldown || goal.cooldown <= 0) {
          const gdx = ball.x - goal.x;
          const gdy = ball.y - goal.y;
          if (Math.abs(gdx) < goal.w / 2 && Math.abs(gdy) < goal.h / 2) {
            // GOAL SCORED!
            sounds.playGoalCheer();
            this.particles.addFireworks(goal.x, goal.y, 70);
            this.particles.addConfetti(goal.x, goal.y, 60);
            goal.cooldown = 3.0;

            // Reset ball position
            ball.vx = (Math.random() - 0.5) * 50;
            ball.vy = (Math.random() - 0.5) * 50;
            ball.x = goal.respawnX || goal.x - 300;
            ball.y = goal.respawnY || goal.y;

            if (onEvent) onEvent('goal_scored', { goal, ball });
          }
        }
      }
    }

    // Update goal cooldowns
    for (const goal of this.goals) {
      if (goal.cooldown > 0) goal.cooldown -= dt;
    }

    // 4. Animal Friends
    for (const friend of this.animalFriends) {
      friend.time = (friend.time || 0) + dt;
      const dx = carX - friend.x;
      const dy = carY - friend.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 110) {
        if (onEvent) onEvent('near_animal', friend);
      }
    }
  }

  render(ctx, bounds) {
    ctx.save();

    // Render Goals
    for (const goal of this.goals) {
      if (bounds && (goal.x < bounds.left - 150 || goal.x > bounds.right + 150 ||
                     goal.y < bounds.top - 150 || goal.y > bounds.bottom + 150)) {
        continue;
      }
      this.drawSoccerGoal(ctx, goal);
    }

    // Render Soccer Balls
    for (const ball of this.soccerBalls) {
      if (bounds && (ball.x < bounds.left - 100 || ball.x > bounds.right + 100 ||
                     ball.y < bounds.top - 100 || ball.y > bounds.bottom + 100)) {
        continue;
      }
      this.drawSoccerBall(ctx, ball);
    }

    // Render Items
    for (const item of this.items) {
      if (bounds && (item.x < bounds.left - 80 || item.x > bounds.right + 80 ||
                     item.y < bounds.top - 80 || item.y > bounds.bottom + 80)) {
        continue;
      }

      const t = item.time || 0;

      if (item.type === 'star') {
        const floatY = Math.sin(t * 4) * 8;
        const scale = 1.0 + Math.sin(t * 6) * 0.12;
        ctx.save();
        ctx.translate(item.x, item.y + floatY);
        ctx.scale(scale, scale);
        ctx.rotate(t * 1.8);

        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#ffbe0b';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;

        this.drawStar(ctx, 0, 0, 5, 26, 13);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

      } else if (item.type === 'rainbow_ring') {
        // Floating Rainbow Jump Ring
        const ringScale = 1.0 + Math.sin(t * 3) * 0.08;
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.scale(ringScale, ringScale);

        ctx.lineWidth = 8;
        ctx.strokeStyle = '#ff007f';
        ctx.beginPath();
        ctx.arc(0, 0, 48, 0, Math.PI * 2);
        ctx.stroke();

        ctx.lineWidth = 5;
        ctx.strokeStyle = '#ffbe0b';
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.stroke();

        ctx.lineWidth = 3;
        ctx.strokeStyle = '#00f5d4';
        ctx.beginPath();
        ctx.arc(0, 0, 36, 0, Math.PI * 2);
        ctx.stroke();

        // Star on top
        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⭐', 0, -48);
        ctx.restore();

      } else if (item.type === 'star_magnet') {
        const bobY = Math.sin(t * 4) * 6;
        ctx.save();
        ctx.translate(item.x, item.y + bobY);
        ctx.font = '42px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🧲', 0, 0);
        ctx.restore();

      } else if (item.type === 'car_wash') {
        // Bubble Car Wash Arch
        ctx.save();
        ctx.translate(item.x, item.y);

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.roundRect(-60, -50, 120, 100, 16);
        ctx.stroke();

        ctx.font = '36px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🧼', 0, -25);
        ctx.fillText('🫧', 0, 25);
        ctx.restore();

      } else if (item.type === 'balloon') {
        const bobY = Math.sin(t * 3 + (item.x % 10)) * 10;
        const swayAngle = Math.sin(t * 2.5) * 0.15;
        ctx.save();
        ctx.translate(item.x, item.y + bobY);
        ctx.rotate(swayAngle);

        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 2.5;
        ctx.moveTo(0, 18);
        ctx.quadraticCurveTo(8, 34, 0, 50);
        ctx.stroke();

        ctx.fillStyle = item.color || '#ff007f';
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 28, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.ellipse(-7, -8, 7, 11, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = item.color || '#ff007f';
        ctx.beginPath();
        ctx.moveTo(-4, 25);
        ctx.lineTo(4, 25);
        ctx.lineTo(0, 30);
        ctx.closePath();
        ctx.fill();

        ctx.restore();

      } else if (item.type === 'boost_pad') {
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(item.angle || 0);

        ctx.fillStyle = '#1e1b4b';
        ctx.strokeStyle = '#06d6a0';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-35, -48, 70, 96, 12);
        ctx.fill();
        ctx.stroke();

        const phase = (t * 8) % 3;
        for (let c = 0; c < 3; c++) {
          const alpha = ((c - phase + 3) % 3) / 3;
          ctx.strokeStyle = `rgba(6, 214, 160, ${0.3 + alpha * 0.7})`;
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          const yOff = -22 + c * 22;
          ctx.moveTo(-22, yOff + 10);
          ctx.lineTo(0, yOff - 8);
          ctx.lineTo(22, yOff + 10);
          ctx.stroke();
        }
        ctx.restore();

      } else if (item.type === 'ramp') {
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(item.angle || 0);

        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-42, -56, 84, 112, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#d97706';
        for (let s = -35; s < 45; s += 24) {
          ctx.fillRect(-38, s, 76, 12);
        }

        ctx.fillStyle = '#ffffff';
        ctx.font = '32px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡', 0, 0);

        ctx.restore();

      } else if (item.type === 'bouncy_mushroom') {
        const bounceScale = 1.0 + (item.bounceAnim || 0) * 0.45;
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.scale(bounceScale, bounceScale);

        // Stem
        ctx.fillStyle = '#fdf0d5';
        ctx.beginPath();
        ctx.roundRect(-14, -6, 28, 36, 8);
        ctx.fill();

        // Cap
        ctx.fillStyle = item.color || '#ff477e';
        ctx.beginPath();
        ctx.arc(0, -6, 36, Math.PI, 0);
        ctx.closePath();
        ctx.fill();

        // White Dots
        ctx.fillStyle = '#ffffff';
        [[-16, -20, 7], [0, -28, 8], [16, -20, 7], [-6, -12, 5], [10, -11, 5]].forEach(([dx, dy, r]) => {
          ctx.beginPath();
          ctx.arc(dx, dy, r, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.restore();

      } else if (item.type === 'lost_pet') {
        const jumpY = Math.abs(Math.sin(t * 5)) * 10;
        ctx.save();
        ctx.translate(item.x, item.y - jumpY);
        ctx.font = '44px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.petEmoji || '🐶', 0, 0);

        ctx.font = '22px sans-serif';
        ctx.fillText('💖', 22, -24);
        ctx.restore();

      } else if (item.type === 'mud_puddle') {
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.fillStyle = 'rgba(127, 85, 57, 0.65)';
        ctx.beginPath();
        ctx.ellipse(0, 0, item.radius || 48, (item.radius || 48) * 0.7, item.rotation || 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Render Animal Friends
    for (const friend of this.animalFriends) {
      if (bounds && (friend.x < bounds.left - 100 || friend.x > bounds.right + 100 ||
                     friend.y < bounds.top - 100 || friend.y > bounds.bottom + 100)) {
        continue;
      }
      const t = friend.time || 0;
      const danceY = Math.abs(Math.sin(t * 3.5)) * 8;

      ctx.save();
      ctx.translate(friend.x, friend.y - danceY);

      ctx.font = '54px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(friend.emoji || '🐻', 0, 0);

      // Speech bubble
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-30, -58, 60, 36, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = '24px sans-serif';
      ctx.fillText(friend.wantsEmoji || '🍦', 0, -40);

      // Bubble pointer
      ctx.beginPath();
      ctx.fillStyle = '#ffffff';
      ctx.moveTo(-6, -22);
      ctx.lineTo(6, -22);
      ctx.lineTo(0, -14);
      ctx.fill();

      // Name tag
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 15px "Fredoka", sans-serif';
      ctx.fillText(friend.name || 'Friend', 0, 36);

      ctx.restore();
    }

    ctx.restore();
  }

  drawSoccerGoal(ctx, goal) {
    ctx.save();
    ctx.translate(goal.x, goal.y);

    // Goal Net Frame
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(-goal.w / 2, -goal.h / 2, goal.w, goal.h);

    // Net mesh grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    for (let x = -goal.w / 2 + 15; x < goal.w / 2; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, -goal.h / 2);
      ctx.lineTo(x, goal.h / 2);
      ctx.stroke();
    }
    for (let y = -goal.h / 2 + 15; y < goal.h / 2; y += 20) {
      ctx.beginPath();
      ctx.moveTo(-goal.w / 2, y);
      ctx.lineTo(goal.w / 2, y);
      ctx.stroke();
    }

    // Goal Post Flags
    ctx.font = '32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🥅 GOAL', 0, -goal.h / 2 - 20);

    ctx.restore();
  }

  drawSoccerBall(ctx, ball) {
    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.rotate(ball.rotation || 0);

    // Ball shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(4, 6, ball.radius || 32, (ball.radius || 32) * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ball Body
    if (ball.ballType === 'beach_ball') {
      ctx.font = `${(ball.radius || 32) * 2}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🏖️', 0, 0);
    } else {
      ctx.font = `${(ball.radius || 32) * 2}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚽', 0, 0);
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
