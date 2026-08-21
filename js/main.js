/**
 * Kids Infinite Car Adventure - Main Game Entrypoint
 */

import { sounds } from './engine/audio.js';
import { Camera } from './engine/camera.js';
import { InputManager } from './engine/input.js';
import { ParticleSystem } from './entities/particles.js';
import { CollectibleManager } from './entities/collectibles.js';
import { Car, VEHICLE_MODELS, COLOR_PALETTE, ROOF_TOPPERS, HORN_OPTIONS } from './entities/car.js';
import { WorldManager } from './world/world.js';
import { RewardsManager } from './challenges/rewards.js';
import { QuestManager } from './challenges/quests.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');

    this.garageCanvas = document.getElementById('garagePreviewCanvas');
    this.garageCtx = this.garageCanvas ? this.garageCanvas.getContext('2d') : null;

    this.input = new InputManager();
    this.camera = new Camera(this.canvas);
    this.particles = new ParticleSystem();
    this.collectibles = new CollectibleManager(this.particles);
    this.car = new Car(800, 800); // Start near Sunny Valley Farm
    this.world = new WorldManager(this.collectibles);
    this.rewards = new RewardsManager();
    this.quests = new QuestManager(this.rewards, this.particles);

    this.lastTime = performance.now();
    this.previewAngle = 0;

    this.setupWindow();
    this.setupUI();
    this.setupGarageModal();
    this.setupStickersModal();

    requestAnimationFrame((t) => this.loop(t));
  }

  setupWindow() {
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      this.canvas.width = window.innerWidth * dpr;
      this.canvas.height = window.innerHeight * dpr;
      this.ctx.resetTransform();
    };

    window.addEventListener('resize', resize);
    resize();

    const initAudio = () => {
      sounds.init();
      window.removeEventListener('pointerdown', initAudio);
      window.removeEventListener('touchstart', initAudio);
      window.removeEventListener('keydown', initAudio);
    };
    window.addEventListener('pointerdown', initAudio);
    window.addEventListener('touchstart', initAudio, { passive: true });
    window.addEventListener('keydown', initAudio);
  }

  setupUI() {
    // Audio Toggle
    const btnAudio = document.getElementById('btn-toggle-audio');
    const audioIcon = document.getElementById('audio-icon');
    if (btnAudio && audioIcon) {
      btnAudio.addEventListener('click', () => {
        const isMuted = sounds.toggleMute();
        audioIcon.textContent = isMuted ? '🔇' : '🔊';
      });
    }

    // Paint Mode Toggle
    const btnPaint = document.getElementById('btn-toggle-paint');
    const paintLabel = document.getElementById('paint-label');
    const togglePaint = () => {
      const isPainting = this.car.togglePaintMode();
      if (btnPaint) {
        btnPaint.classList.toggle('active', isPainting);
        if (paintLabel) paintLabel.textContent = isPainting ? 'Paint: ON! 🌈' : 'Paint: OFF';
      }
      sounds.playBounce();
      if (isPainting) this.rewards.unlock('paint_artist');
    };

    btnPaint?.addEventListener('click', togglePaint);
    this.togglePaintMode = togglePaint;

    // Time of Day Toggle
    const btnTime = document.getElementById('btn-toggle-time');
    const timeIcon = document.getElementById('time-icon');
    if (btnTime && timeIcon) {
      btnTime.addEventListener('click', () => {
        const nextTime = this.world.toggleTimeOfDay();
        timeIcon.textContent = nextTime.icon;
      });
    }

    // Quest banner click: skip to next quest
    const questBanner = document.getElementById('quest-banner');
    if (questBanner) {
      questBanner.addEventListener('click', () => {
        this.quests.initQuest(this.quests.activeQuestIndex + 1);
        sounds.playBounce();
      });
    }
  }

  setupGarageModal() {
    const modal = document.getElementById('modal-garage');
    const btnOpen = document.getElementById('btn-open-garage');
    const btnClose = document.getElementById('btn-close-garage');

    if (!modal) return;

    btnOpen?.addEventListener('click', () => {
      modal.classList.add('active');
      sounds.resume();
    });

    btnClose?.addEventListener('click', () => {
      modal.classList.remove('active');
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });

    // 1. Car Type Selector
    const typeSelector = document.getElementById('car-type-selector');
    if (typeSelector) {
      typeSelector.innerHTML = '';
      Object.entries(VEHICLE_MODELS).forEach(([key, model]) => {
        const card = document.createElement('div');
        card.className = `garage-option-card ${this.car.modelKey === key ? 'selected' : ''}`;
        card.innerHTML = `
          <div class="icon">${model.icon}</div>
          <div class="label">${model.name}</div>
        `;
        card.addEventListener('click', () => {
          this.car.modelKey = key;
          sounds.playBounce();
          typeSelector.querySelectorAll('.garage-option-card').forEach(c => c.classList.remove('selected'));
          card.classList.add('selected');
          this.rewards.unlock('garage_style');
        });
        typeSelector.appendChild(card);
      });
    }

    // 2. Color Palette Selector
    const colorSelector = document.getElementById('car-color-selector');
    if (colorSelector) {
      colorSelector.innerHTML = '';
      COLOR_PALETTE.forEach(c => {
        const swatch = document.createElement('div');
        swatch.className = `color-swatch ${this.car.primaryColor === c.hex ? 'selected' : ''}`;
        swatch.style.backgroundColor = c.hex;
        swatch.title = c.name;
        swatch.addEventListener('click', () => {
          this.car.primaryColor = c.hex;
          sounds.playStarPickup();
          colorSelector.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
          swatch.classList.add('selected');
          this.rewards.unlock('garage_style');
        });
        colorSelector.appendChild(swatch);
      });
    }

    // 3. Roof Topper Selector
    const topperSelector = document.getElementById('car-topper-selector');
    if (topperSelector) {
      topperSelector.innerHTML = '';
      ROOF_TOPPERS.forEach(t => {
        const card = document.createElement('div');
        card.className = `garage-option-card ${this.car.roofTopper === t.id ? 'selected' : ''}`;
        card.innerHTML = `
          <div class="icon">${t.emoji || '❌'}</div>
          <div class="label">${t.name}</div>
        `;
        card.addEventListener('click', () => {
          this.car.roofTopper = t.id;
          sounds.playBounce();
          topperSelector.querySelectorAll('.garage-option-card').forEach(c => c.classList.remove('selected'));
          card.classList.add('selected');
          this.rewards.unlock('garage_style');
        });
        topperSelector.appendChild(card);
      });
    }

    // 4. Horn Sound Selector
    const hornSelector = document.getElementById('car-horn-selector');
    if (hornSelector) {
      hornSelector.innerHTML = '';
      HORN_OPTIONS.forEach(h => {
        const card = document.createElement('div');
        card.className = `garage-option-card ${this.car.hornType === h.id ? 'selected' : ''}`;
        card.innerHTML = `
          <div class="icon">${h.emoji}</div>
          <div class="label">${h.name}</div>
        `;
        card.addEventListener('click', () => {
          this.car.hornType = h.id;
          sounds.playHorn(h.id);
          hornSelector.querySelectorAll('.garage-option-card').forEach(c => c.classList.remove('selected'));
          card.classList.add('selected');
        });
        hornSelector.appendChild(card);
      });
    }
  }

  setupStickersModal() {
    const modal = document.getElementById('modal-stickers');
    const btnOpen = document.getElementById('btn-open-stickers');
    const btnClose = document.getElementById('btn-close-stickers');
    const grid = document.getElementById('stickers-grid');

    if (!modal) return;

    btnOpen?.addEventListener('click', () => {
      this.rewards.renderStickerBookUI(grid);
      modal.classList.add('active');
    });

    btnClose?.addEventListener('click', () => {
      modal.classList.remove('active');
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });
  }

  onStuntLand(stuntData) {
    if (stuntData.spins >= 1) {
      this.camera.shake(18);
      sounds.playVictory();
      this.particles.addFireworks(this.car.x, this.car.y, 45);
      this.particles.addConfetti(this.car.x, this.car.y, 50);
      const bonus = stuntData.spins * 25;
      this.rewards.addStars(bonus);
      this.rewards.unlock('stunt_spin');
      this.quests.showCelebrationBanner(`SUPER ${stuntData.spins * 360}° SPIN! 🚀`, `+${bonus} Bonus Stars!`);
    } else if (stuntData.airTime > 0.6) {
      this.camera.shake(12);
      sounds.playBounce();
      this.particles.addStarSparkleBurst(this.car.x, this.car.y, 16);
      this.rewards.addStars(10);
      this.quests.showCelebrationBanner('AWESOME JUMP! 🌟', '+10 Bonus Stars!');
    }
  }

  loop(currentTime) {
    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    // 1. Read Inputs
    const inputState = this.input.getState();

    // Toggle Paint with KeyP or touch
    if (inputState.paintTrigger) {
      this.togglePaintMode();
    }

    // 2. Update Car Physics
    this.car.update(dt, inputState, this.particles, (stunt) => this.onStuntLand(stunt));

    // 3. Update Camera
    this.camera.update(this.car, dt);

    // 4. Update World Chunks & NPC Traffic
    this.world.update(dt, this.camera, this.car);

    // 5. Update Collectibles, Soccer Balls & Animal Friends
    this.collectibles.update(dt, this.car, (eventType, item) => {
      this.quests.onGameEvent(eventType, item, this.car);
    });

    // 6. Update Particles
    this.particles.update(dt);

    // 7. Update Distance & Speedometer UI
    const speedKmH = Math.round(Math.abs(this.car.speed) * 0.18);
    const speedNumEl = document.getElementById('speed-num');
    if (speedNumEl) speedNumEl.textContent = speedKmH;

    if (speedKmH > 80) {
      this.rewards.unlock('speed_turbo');
    }

    // Update Floating Compass
    this.quests.updateCompass(this.car, this.collectibles);

    // 8. Render Frame
    this.render();

    // 9. Render Garage Live Preview if open
    this.renderGaragePreview(dt);

    requestAnimationFrame((t) => this.loop(t));
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Apply Camera Transform
    this.camera.applyTransform(ctx);

    // A. World Ground & Road Segments
    this.world.renderGround(ctx, this.camera);

    // B. Ground Tire & Rainbow Paint Tracks
    this.particles.renderTracks(ctx);

    // C. World Props, Trees, Landmarks & Friendly NPC Cars
    this.world.renderProps(ctx, this.camera);

    // D. Collectibles, Soccer Balls & Animals
    this.collectibles.render(ctx, this.camera.getViewportBounds());

    // E. Player Vehicle
    this.car.render(ctx);

    // F. Airborne Particles (Smoke, Confetti, Star Sparkles, Soap Bubbles, Fireworks)
    this.particles.renderParticles(ctx);

    // Restore Camera Transform
    this.camera.restoreTransform(ctx);

    // G. Ambient Lighting & Headlights Overlay
    this.world.renderLighting(ctx, this.canvas, this.car, this.camera);
  }

  renderGaragePreview(dt) {
    if (!this.garageCtx || !document.getElementById('modal-garage')?.classList.contains('active')) return;

    const gctx = this.garageCtx;
    gctx.clearRect(0, 0, this.garageCanvas.width, this.garageCanvas.height);

    this.previewAngle += dt * 1.5;

    gctx.save();
    gctx.translate(this.garageCanvas.width / 2, this.garageCanvas.height / 2);
    gctx.scale(1.1, 1.1);

    const tempCar = new Car(0, 0);
    tempCar.modelKey = this.car.modelKey;
    tempCar.primaryColor = this.car.primaryColor;
    tempCar.roofTopper = this.car.roofTopper;
    tempCar.angle = this.previewAngle;

    tempCar.render(gctx);

    gctx.restore();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
