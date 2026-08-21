/**
 * Customizable Player Car with Arcade Physics, Drifting, Jump Stunts, Bunny Hops, Rainbow Paint Mode & Big Chunky Visuals
 */

import { sounds } from '../engine/audio.js';

export const VEHICLE_MODELS = {
  roadster: { name: 'Speedy Roadster', length: 90, width: 48, maxSpeed: 520, accel: 720, grip: 0.88, icon: '🏎️' },
  monster_truck: { name: 'Monster Truck', length: 102, width: 64, maxSpeed: 470, accel: 780, grip: 0.93, icon: '🛻' },
  ice_cream: { name: 'Ice Cream Van', length: 98, width: 52, maxSpeed: 420, accel: 580, grip: 0.86, icon: '🍦' },
  police: { name: 'Police Cruiser', length: 92, width: 48, maxSpeed: 530, accel: 740, grip: 0.89, icon: '🚓' },
  fire_engine: { name: 'Fire Engine', length: 112, width: 54, maxSpeed: 440, accel: 640, grip: 0.87, icon: '🚒' },
  school_bus: { name: 'Sunny Bus', length: 120, width: 54, maxSpeed: 410, accel: 550, grip: 0.85, icon: '🚌' },
  rocket_kart: { name: 'Rocket Kart', length: 82, width: 44, maxSpeed: 600, accel: 880, grip: 0.83, icon: '🚀' },
};

export const COLOR_PALETTE = [
  { name: 'Cherry Red', hex: '#ff0054' },
  { name: 'Electric Blue', hex: '#00b4d8' },
  { name: 'Lime Green', hex: '#06d6a0' },
  { name: 'Sun Yellow', hex: '#ffbe0b' },
  { name: 'Vibrant Purple', hex: '#8338ec' },
  { name: 'Bubblegum Pink', hex: '#ff70a6' },
  { name: 'Blazing Orange', hex: '#fb5607' },
  { name: 'Pure White', hex: '#ffffff' },
  { name: 'Midnight Dark', hex: '#2b2d42' },
];

export const ROOF_TOPPERS = [
  { id: 'none', name: 'None', emoji: '' },
  { id: 'duck', name: 'Rubber Duck', emoji: '🦆' },
  { id: 'crown', name: 'Golden Crown', emoji: '👑' },
  { id: 'donut', name: 'Giant Donut', emoji: '🍩' },
  { id: 'siren', name: 'Police Siren', emoji: '🚨' },
  { id: 'propeller', name: 'Propeller', emoji: '🚁' },
  { id: 'cake', name: 'Party Cake', emoji: '🎂' },
  { id: 'dino', name: 'Dino Spikes', emoji: '🦕' },
];

export const HORN_OPTIONS = [
  { id: 'beep', name: 'Beep Beep', emoji: '🚗' },
  { id: 'quack', name: 'Duck Quack', emoji: '🦆' },
  { id: 'boing', name: 'Cartoon Boing', emoji: '🦘' },
  { id: 'trumpet', name: 'Party Trumpet', emoji: '🎺' },
  { id: 'siren', name: 'Siren Wee-Woo', emoji: '🚨' },
];

export class Car {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = -Math.PI / 2; // Face Up
    this.angularVelocity = 0;
    this.speed = 0;

    // Car customization
    this.modelKey = 'roadster';
    this.primaryColor = '#ff0054';
    this.roofTopper = 'duck';
    this.hornType = 'beep';

    // Stunt / Jump state
    this.isAirborne = false;
    this.jumpHeight = 0;
    this.jumpVelocityZ = 0;
    this.airTime = 0;
    this.jumpRotation = 0;
    this.jumpStartAngle = 0;

    // Boost & Paint states
    this.boostTimer = 0;
    this.isBoosting = false;
    this.isPainting = false;
    this.paintColorIndex = 0;
    this.paintColors = ['#ff007f', '#ffbe0b', '#06d6a0', '#00b4d8', '#8338ec', '#fb5607', '#ff0054'];

    // Magnet power-up
    this.magnetTimer = 0;

    // Items carried
    this.carriedPet = null;
    this.carriedTreat = null;
    this.mudTimer = 0;

    // Visuals & animations
    this.steerAngle = 0;
    this.wobble = 0;
    this.sirenFlashTime = 0;
    this.radius = 42; // Larger collision radius to match new bigger size
  }

  get model() {
    return VEHICLE_MODELS[this.modelKey] || VEHICLE_MODELS.roadster;
  }

  applyBoost(multiplier = 1.7, duration = 1.6) {
    this.boostTimer = Math.max(this.boostTimer, duration);
    this.isBoosting = true;
    this.vx += Math.cos(this.angle) * 240;
    this.vy += Math.sin(this.angle) * 240;
  }

  launchJump(angle, power = 1.2) {
    this.isAirborne = true;
    this.jumpVelocityZ = 460 * power;
    this.airTime = 0;
    this.jumpRotation = 0;
    this.jumpStartAngle = this.angle;
  }

  bunnyHop() {
    if (!this.isAirborne) {
      this.isAirborne = true;
      this.jumpVelocityZ = 340;
      this.airTime = 0;
      this.jumpRotation = 0;
      this.jumpStartAngle = this.angle;
      sounds.playHop();
      this.wobble = 0.8;
    }
  }

  togglePaintMode() {
    this.isPainting = !this.isPainting;
    return this.isPainting;
  }

  applyMudSplatter() {
    this.mudTimer = 5.0;
  }

  cleanCar() {
    this.mudTimer = 0;
    sounds.playCarWashBubbles();
    this.wobble = 1.2;
  }

  flipUpright() {
    this.vx = 0;
    this.vy = 0;
    this.angularVelocity = 0;
    sounds.playBounce();
  }

  update(dt, inputState, particles, onStuntComplete) {
    const model = this.model;

    // Boost timer
    if (this.boostTimer > 0) {
      this.boostTimer -= dt;
      this.isBoosting = true;
      if (Math.random() < 0.75) {
        const exhaustDist = model.length / 2;
        const exX = this.x - Math.cos(this.angle) * exhaustDist;
        const exY = this.y - Math.sin(this.angle) * exhaustDist;
        particles.addRainbowSparkle(exX, exY);
      }
    } else {
      this.isBoosting = false;
    }

    if (this.mudTimer > 0) {
      this.mudTimer -= dt;
    }

    if (this.magnetTimer > 0) {
      this.magnetTimer -= dt;
    }

    // Horn Trigger & Hop
    if (inputState.hornTrigger) {
      sounds.playHorn(this.hornType);
      this.bunnyHop();
    }
    if (inputState.resetTrigger) {
      this.flipUpright();
    }
    if (inputState.boostTrigger && !this.isBoosting) {
      this.applyBoost(1.6, 1.4);
      sounds.playTurbo();
    }

    // 1. Airborne / Jump Mechanics
    if (this.isAirborne) {
      this.airTime += dt;
      this.jumpHeight += this.jumpVelocityZ * dt;
      this.jumpVelocityZ -= 800 * dt; // Gravity

      // Smooth air spinning for stunts
      const airSpinRate = 4.8;
      this.angle += inputState.steer * airSpinRate * dt;
      this.jumpRotation += Math.abs(inputState.steer * airSpinRate * dt);

      // Landing
      if (this.jumpHeight <= 0) {
        this.jumpHeight = 0;
        this.isAirborne = false;
        this.jumpVelocityZ = 0;

        const fullSpins = Math.floor(this.jumpRotation / (Math.PI * 2));
        if (onStuntComplete) {
          onStuntComplete({
            airTime: this.airTime,
            spins: fullSpins,
            jumpPower: this.airTime > 0.6 ? 'HUGE' : 'NICE',
          });
        }
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.speed = Math.hypot(this.vx, this.vy);
      return;
    }

    // 2. Ground Physics
    const isThrottling = Math.abs(inputState.throttle) > 0.05;
    const accelRate = model.accel * (this.isBoosting ? 1.6 : 1.0);
    const maxSpd = model.maxSpeed * (this.isBoosting ? 1.5 : 1.0);

    if (inputState.throttle > 0) {
      this.speed = Math.min(maxSpd, this.speed + accelRate * dt);
    } else if (inputState.throttle < 0) {
      if (this.speed > 10) {
        this.speed = Math.max(0, this.speed - accelRate * 1.8 * dt);
      } else {
        this.speed = Math.max(-maxSpd * 0.45, this.speed - accelRate * 0.7 * dt);
      }
    } else {
      this.speed *= 0.975;
      if (Math.abs(this.speed) < 2) this.speed = 0;
    }

    // Steering
    const steerSpeedFactor = Math.min(1.0, Math.abs(this.speed) / 110);
    const turnDirection = this.speed >= 0 ? 1 : -1;
    const steerRate = 2.9 * modelKeyTurnBonus(this.modelKey);
    this.angle += inputState.steer * steerRate * steerSpeedFactor * turnDirection * dt;
    this.steerAngle = inputState.steer * 0.42;

    const forwardX = Math.cos(this.angle) * this.speed;
    const forwardY = Math.sin(this.angle) * this.speed;

    const grip = model.grip;
    this.vx = this.vx * (1 - grip) + forwardX * grip;
    this.vy = this.vy * (1 - grip) + forwardY * grip;

    // Tire positions
    const halfW = model.width * 0.48;
    const halfL = model.length * 0.42;
    const cosA = Math.cos(this.angle);
    const sinA = Math.sin(this.angle);

    const rWheelX = this.x - cosA * halfL - sinA * halfW;
    const rWheelY = this.y - sinA * halfL + cosA * halfW;
    const lWheelX = this.x - cosA * halfL + sinA * halfW;
    const lWheelY = this.y - sinA * halfL - cosA * halfW;

    // Paint Trail Mode (Draw colorful tire tracks continuously!)
    if (this.isPainting && Math.abs(this.speed) > 20) {
      this.paintColorIndex = (this.paintColorIndex + 0.05) % this.paintColors.length;
      const paintColor = this.paintColors[Math.floor(this.paintColorIndex)];
      particles.addRainbowPaintTrack(rWheelX, rWheelY, rWheelX + this.vx * dt * 0.6, rWheelY + this.vy * dt * 0.6, paintColor, 12);
      particles.addRainbowPaintTrack(lWheelX, lWheelY, lWheelX + this.vx * dt * 0.6, lWheelY + this.vy * dt * 0.6, paintColor, 12);
    }

    // Drift / Skid tire marks
    const driftAngle = Math.abs(Math.atan2(this.vy, this.vx) - this.angle);
    const isDrifting = driftAngle > 0.35 && Math.abs(this.speed) > 180;

    if ((isDrifting || Math.abs(inputState.steer) > 0.7 && this.speed > 220) && !this.isPainting) {
      const trackColor = this.mudTimer > 0 ? '#7f5539' : '#2b2d42';
      particles.addTireTrack(rWheelX, rWheelY, rWheelX + this.vx * dt * 0.5, rWheelY + this.vy * dt * 0.5, 0.35, trackColor, 8);
      particles.addTireTrack(lWheelX, lWheelY, lWheelX + this.vx * dt * 0.5, lWheelY + this.vy * dt * 0.5, 0.35, trackColor, 8);

      if (Math.random() < 0.4) {
        particles.addSmoke(rWheelX, rWheelY, -this.vx * 0.2, -this.vy * 0.2, 'rgba(220, 220, 220, 0.65)', 9);
      }
    }

    // Exhaust smoke when driving
    if (isThrottling && Math.abs(this.speed) > 30 && Math.random() < 0.3) {
      const exX = this.x - Math.cos(this.angle) * (model.length / 2);
      const exY = this.y - Math.sin(this.angle) * (model.length / 2);
      particles.addSmoke(exX, exY, -this.vx * 0.1, -this.vy * 0.1, 'rgba(240, 240, 240, 0.5)', 7);
    }

    // Move car
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Audio modulation
    const speedFrac = Math.abs(this.speed) / model.maxSpeed;
    sounds.updateEngine(speedFrac, isThrottling, this.isBoosting);

    if (this.wobble > 0) this.wobble -= dt * 4;
    this.sirenFlashTime += dt * 8;
  }

  render(ctx) {
    const model = this.model;
    const halfL = model.length / 2;
    const halfW = model.width / 2;

    ctx.save();
    ctx.translate(this.x, this.y);

    // 1. Shadow (expands when jumping)
    ctx.save();
    const shadowScale = 1.0 + this.jumpHeight * 0.003;
    const shadowAlpha = Math.max(0.12, 0.38 - this.jumpHeight * 0.0015);
    ctx.rotate(this.angle);
    ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha})`;
    ctx.beginPath();
    ctx.ellipse(10 + this.jumpHeight * 0.15, 10 + this.jumpHeight * 0.15, halfL * shadowScale, halfW * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Air elevation scale & jump offset
    const airScale = 1.0 + (this.jumpHeight / 250);
    ctx.scale(airScale, airScale);
    ctx.rotate(this.angle);

    // Wobble animation on horn / bounce
    if (this.wobble > 0) {
      const wAngle = Math.sin(this.wobble * 20) * 0.14;
      ctx.rotate(wAngle);
    }

    // 3. Draw Chunky Wheels
    this.drawWheels(ctx, model, halfL, halfW);

    // 4. Draw Vehicle Body
    this.drawCarBody(ctx, model, halfL, halfW);

    // 5. Draw Roof Topper / Accessory
    this.drawRoofTopper(ctx, halfL, halfW);

    // 6. Draw Carried Pet / Treat
    if (this.carriedPet) {
      ctx.font = '36px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.carriedPet.petEmoji || '🐶', 0, 0);
    } else if (this.carriedTreat) {
      ctx.font = '34px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.carriedTreat.icon || '🍦', 0, 0);
    }

    ctx.restore();
  }

  drawWheels(ctx, model, halfL, halfW) {
    const isMonster = this.modelKey === 'monster_truck';
    const wheelW = isMonster ? 28 : 18;
    const wheelL = isMonster ? 38 : 28;
    const wheelColor = this.mudTimer > 0 ? '#7f5539' : '#1e293b';

    const wheels = [
      { x: halfL * 0.62, y: -halfW - 3, isFront: true },
      { x: halfL * 0.62, y: halfW + 3, isFront: true },
      { x: -halfL * 0.62, y: -halfW - 3, isFront: false },
      { x: -halfL * 0.62, y: halfW + 3, isFront: false },
    ];

    for (const w of wheels) {
      ctx.save();
      ctx.translate(w.x, w.y);
      if (w.isFront) {
        ctx.rotate(this.steerAngle);
      }
      // Tire Rubber
      ctx.fillStyle = wheelColor;
      ctx.beginPath();
      ctx.roundRect(-wheelL / 2, -wheelW / 2, wheelL, wheelW, 6);
      ctx.fill();

      // Tire Tread details
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(-wheelL / 2, -wheelW / 2, wheelL, wheelW);

      // Shiny Rim
      ctx.fillStyle = isMonster ? '#fbbf24' : '#cbd5e1';
      ctx.beginPath();
      ctx.arc(0, 0, wheelW * 0.32, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  drawCarBody(ctx, model, halfL, halfW) {
    const color = this.primaryColor;

    if (this.modelKey === 'ice_cream') {
      // Pastel Ice Cream Van
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-halfL, -halfW, model.length, model.width, 14);
      ctx.fill();
      ctx.stroke();

      // Pink decorative roof stripes
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(-halfL + 12, -halfW + 6, model.length - 24, 9);

      // Windshield
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.roundRect(halfL * 0.22, -halfW + 6, 22, model.width - 12, 6);
      ctx.fill();

      // Giant Soft Ice Cream on roof
      ctx.font = '38px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🍦', -6, 0);

    } else if (this.modelKey === 'police') {
      // Police Cruiser
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-halfL, -halfW, model.length, model.width, 12);
      ctx.fill();
      ctx.stroke();

      // White doors / center
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-halfL * 0.3, -halfW + 3, halfL * 0.8, model.width - 6);

      // Windshield
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(halfL * 0.2, -halfW + 6, 20, model.width - 12, 6);
      ctx.fill();

      // Police text
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 13px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('POLICE', 0, 4);

      // Flashing Light Bar
      const flash = Math.sin(this.sirenFlashTime) > 0;
      ctx.fillStyle = flash ? '#ef4444' : '#3b82f6';
      ctx.fillRect(-10, -halfW + 8, 10, 10);
      ctx.fillStyle = flash ? '#3b82f6' : '#ef4444';
      ctx.fillRect(0, -halfW + 8, 10, 10);

    } else if (this.modelKey === 'fire_engine') {
      // Fire Truck
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-halfL, -halfW, model.length, model.width, 10);
      ctx.fill();
      ctx.stroke();

      // Yellow rescue stripes
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-halfL + 10, -halfW + 6, 10, model.width - 12);

      // Rescue Ladder on top
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.strokeRect(-halfL * 0.5, -9, halfL * 1.1, 18);

      // Windshield
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.roundRect(halfL * 0.4, -halfW + 6, 20, model.width - 12, 6);
      ctx.fill();

    } else if (this.modelKey === 'school_bus') {
      // Sunny School Bus
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-halfL, -halfW, model.length, model.width, 12);
      ctx.fill();
      ctx.stroke();

      // Black side rub rails
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-halfL + 6, -halfW + 6, model.length - 12, 4);
      ctx.fillRect(-halfL + 6, halfW - 10, model.length - 12, 4);

      // Windshield
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.roundRect(halfL * 0.42, -halfW + 7, 20, model.width - 14, 6);
      ctx.fill();

    } else if (this.modelKey === 'rocket_kart') {
      // Futuristic Rocket Kart
      ctx.fillStyle = color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;

      ctx.beginPath();
      ctx.moveTo(halfL, 0);
      ctx.lineTo(-halfL * 0.7, -halfW);
      ctx.lineTo(-halfL, -halfW * 0.6);
      ctx.lineTo(-halfL, halfW * 0.6);
      ctx.lineTo(-halfL * 0.7, halfW);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Jet Thruster Nozzle
      ctx.fillStyle = '#475569';
      ctx.fillRect(-halfL - 8, -10, 12, 20);

      // Glowing cockpit bubble
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Jet Flame when moving
      if (this.speed > 50 || this.isBoosting) {
        ctx.fillStyle = this.isBoosting ? '#ff007f' : '#f97316';
        ctx.beginPath();
        const flameLen = 20 + Math.random() * (this.isBoosting ? 38 : 22);
        ctx.moveTo(-halfL - 8, -8);
        ctx.lineTo(-halfL - 8 - flameLen, 0);
        ctx.lineTo(-halfL - 8, 8);
        ctx.closePath();
        ctx.fill();
      }

    } else {
      // Standard Roadster & Monster Truck
      ctx.fillStyle = color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-halfL, -halfW, model.length, model.width, 14);
      ctx.fill();
      ctx.stroke();

      // Racing stripe
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.beginPath();
      ctx.roundRect(-halfL + 8, -5, model.length - 16, 10, 4);
      ctx.fill();

      // Windshield
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(halfL * 0.1, -halfW + 6, 22, model.width - 12, 6);
      ctx.fill();

      // Rear Spoiler
      if (this.modelKey === 'roadster') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-halfL - 6, -halfW + 3, 9, model.width - 6);
      }
    }

    // Big Glowing Headlights
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(halfL - 3, -halfW + 9, 6, 0, Math.PI * 2);
    ctx.arc(halfL - 3, halfW - 9, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawRoofTopper(ctx, halfL, halfW) {
    if (!this.roofTopper || this.roofTopper === 'none') return;
    const topper = ROOF_TOPPERS.find(t => t.id === this.roofTopper);
    if (!topper || !topper.emoji) return;

    ctx.save();
    ctx.translate(-halfL * 0.15, 0);
    ctx.font = '34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(topper.emoji, 0, 0);
    ctx.restore();
  }
}

function modelKeyTurnBonus(modelKey) {
  if (modelKey === 'roadster' || modelKey === 'rocket_kart') return 1.15;
  if (modelKey === 'school_bus' || modelKey === 'fire_engine') return 0.85;
  return 1.0;
}
