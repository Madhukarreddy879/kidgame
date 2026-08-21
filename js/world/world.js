/**
 * Infinite World Manager: Dynamic Chunk Streaming, Day/Night Lighting & Friendly NPC Traffic
 */

import { Chunk, CHUNK_SIZE } from './chunks.js';
import { sounds } from '../engine/audio.js';

export const TIME_OF_DAY = {
  DAY: { id: 'day', name: 'Sunny Day', icon: '☀️', ambientColor: 'rgba(0, 0, 0, 0)' },
  SUNSET: { id: 'sunset', name: 'Golden Sunset', icon: '🌅', ambientColor: 'rgba(249, 115, 22, 0.18)' },
  NIGHT: { id: 'night', name: 'Starry Night', icon: '🌙', ambientColor: 'rgba(15, 23, 42, 0.65)' },
};

export class WorldManager {
  constructor(collectiblesManager) {
    this.collectibles = collectiblesManager;
    this.chunks = new Map();
    this.currentTimeIndex = 0;
    this.timeKeys = [TIME_OF_DAY.DAY, TIME_OF_DAY.SUNSET, TIME_OF_DAY.NIGHT];
    this.time = 0;

    // Friendly NPC Cars roaming the world roads
    this.npcCars = [];
    this.spawnNPCs();
  }

  get currentTime() {
    return this.timeKeys[this.currentTimeIndex];
  }

  toggleTimeOfDay() {
    this.currentTimeIndex = (this.currentTimeIndex + 1) % this.timeKeys.length;
    return this.currentTime;
  }

  spawnNPCs() {
    const npcTypes = [
      { name: 'Duck Mobile', color: '#ffbe0b', topper: '🦆', speed: 180 },
      { name: 'Pink Buggy', color: '#ff70a6', topper: '👑', speed: 200 },
      { name: 'Mint Cruiser', color: '#06d6a0', topper: '🍩', speed: 160 },
      { name: 'Blue Beetle', color: '#00b4d8', topper: '🚁', speed: 210 },
      { name: 'Purple Star', color: '#8338ec', topper: '🎂', speed: 190 },
    ];

    for (let i = 0; i < 8; i++) {
      const type = npcTypes[i % npcTypes.length];
      const isHorizontal = i % 2 === 0;
      this.npcCars.push({
        x: (i - 4) * 800 + 400,
        y: 800 + (isHorizontal ? -30 : (i - 4) * 800),
        angle: isHorizontal ? 0 : Math.PI / 2,
        speed: type.speed,
        color: type.color,
        topper: type.topper,
        name: type.name,
        isHorizontal,
        reactionEmoji: null,
        reactionTimer: 0,
        length: 76,
        width: 42,
      });
    }
  }

  update(dt, camera, playerCar) {
    this.time += dt;

    // 1. Manage visible chunks
    const bounds = camera.getViewportBounds(300);
    const minCX = Math.floor(bounds.left / CHUNK_SIZE);
    const maxCX = Math.floor(bounds.right / CHUNK_SIZE);
    const minCY = Math.floor(bounds.top / CHUNK_SIZE);
    const maxCY = Math.floor(bounds.bottom / CHUNK_SIZE);

    const neededKeys = new Set();

    for (let cx = minCX; cx <= maxCX; cx++) {
      for (let cy = minCY; cy <= maxCY; cy++) {
        const key = `${cx},${cy}`;
        neededKeys.add(key);

        if (!this.chunks.has(key)) {
          const chunk = new Chunk(cx, cy);
          this.chunks.set(key, chunk);

          for (const item of chunk.collectibles) {
            item._chunkKey = key;
            this.collectibles.addItem(item);
          }
          for (const animal of chunk.animals) {
            animal._chunkKey = key;
            this.collectibles.addAnimalFriend(animal);
          }
        }
      }
    }

    // Unload distant chunks
    for (const [key, chunk] of this.chunks.entries()) {
      if (!neededKeys.has(key)) {
        const [cx, cy] = key.split(',').map(Number);
        const centerCX = Math.floor(camera.x / CHUNK_SIZE);
        const centerCY = Math.floor(camera.y / CHUNK_SIZE);

        if (Math.abs(cx - centerCX) > 3 || Math.abs(cy - centerCY) > 3) {
          this.collectibles.items = this.collectibles.items.filter(it => it._chunkKey !== key);
          this.collectibles.animalFriends = this.collectibles.animalFriends.filter(af => af._chunkKey !== key);
          this.collectibles.soccerBalls = this.collectibles.soccerBalls.filter(sb => sb._chunkKey !== key);
          this.collectibles.goals = this.collectibles.goals.filter(g => g._chunkKey !== key);
          this.chunks.delete(key);
        }
      }
    }

    // 2. Update NPC Friendly Cars
    for (const npc of this.npcCars) {
      // Move along road axis
      if (npc.isHorizontal) {
        npc.x += npc.speed * dt;
        npc.angle = 0;
        // Wrap around player view
        if (npc.x > camera.x + 3000) npc.x = camera.x - 3000;
        if (npc.x < camera.x - 3000) npc.x = camera.x + 3000;
      } else {
        npc.y += npc.speed * dt;
        npc.angle = Math.PI / 2;
        if (npc.y > camera.y + 3000) npc.y = camera.y - 3000;
        if (npc.y < camera.y - 3000) npc.y = camera.y + 3000;
      }

      // Check distance to player
      if (playerCar) {
        const dx = playerCar.x - npc.x;
        const dy = playerCar.y - npc.y;
        const dist = Math.hypot(dx, dy);

        // If player honks or drives very close, NPC responds!
        if (dist < 180 && !npc.reactionEmoji) {
          const happyEmojis = ['👋', '🎉', '💖', '⭐', '🚗'];
          npc.reactionEmoji = happyEmojis[Math.floor(Math.random() * happyEmojis.length)];
          npc.reactionTimer = 2.5;
          sounds.playHorn('beep');
        }
      }

      if (npc.reactionTimer > 0) {
        npc.reactionTimer -= dt;
        if (npc.reactionTimer <= 0) {
          npc.reactionEmoji = null;
        }
      }
    }
  }

  renderGround(ctx, camera) {
    const bounds = camera.getViewportBounds(100);
    for (const chunk of this.chunks.values()) {
      if (chunk.worldX + CHUNK_SIZE >= bounds.left && chunk.worldX <= bounds.right &&
          chunk.worldY + CHUNK_SIZE >= bounds.top && chunk.worldY <= bounds.bottom) {
        chunk.renderGround(ctx);
      }
    }
  }

  renderProps(ctx, camera) {
    const bounds = camera.getViewportBounds(100);
    for (const chunk of this.chunks.values()) {
      if (chunk.worldX + CHUNK_SIZE >= bounds.left && chunk.worldX <= bounds.right &&
          chunk.worldY + CHUNK_SIZE >= bounds.top && chunk.worldY <= bounds.bottom) {
        chunk.renderProps(ctx, this.time);
      }
    }

    // Render Friendly NPC Cars
    this.renderNPCs(ctx, bounds);
  }

  renderNPCs(ctx, bounds) {
    for (const npc of this.npcCars) {
      if (bounds && (npc.x < bounds.left - 100 || npc.x > bounds.right + 100 ||
                     npc.y < bounds.top - 100 || npc.y > bounds.bottom + 100)) {
        continue;
      }

      ctx.save();
      ctx.translate(npc.x, npc.y);
      ctx.rotate(npc.angle);

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(6, 6, npc.length / 2, npc.width / 2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Body
      ctx.fillStyle = npc.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-npc.length / 2, -npc.width / 2, npc.length, npc.width, 10);
      ctx.fill();
      ctx.stroke();

      // Windshield
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.roundRect(npc.length * 0.1, -npc.width / 2 + 5, 16, npc.width - 10, 4);
      ctx.fill();

      // Roof Topper
      if (npc.topper) {
        ctx.font = '28px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(npc.topper, -4, 0);
      }

      // Reaction Bubble if waving
      if (npc.reactionEmoji) {
        ctx.save();
        ctx.rotate(-npc.angle); // Keep bubble upright
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-24, -54, 48, 32, 8);
        ctx.fill();
        ctx.stroke();

        ctx.font = '22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(npc.reactionEmoji, 0, -38);
        ctx.restore();
      }

      ctx.restore();
    }
  }

  renderLighting(ctx, canvas, car, camera) {
    const current = this.currentTime;
    if (current.id === 'day') return;

    ctx.save();
    ctx.fillStyle = current.ambientColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (current.id === 'night') {
      const screenCar = camera.worldToScreen(car.x, car.y);
      const angle = car.angle;

      ctx.save();
      ctx.translate(screenCar.x, screenCar.y);
      ctx.rotate(angle);

      const lightGrad = ctx.createRadialGradient(0, 0, 30, 240, 0, 320);
      lightGrad.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
      lightGrad.addColorStop(0.6, 'rgba(254, 240, 138, 0.2)');
      lightGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');

      ctx.fillStyle = lightGrad;
      ctx.beginPath();
      ctx.moveTo(25, -20);
      ctx.lineTo(320, -130);
      ctx.lineTo(320, 130);
      ctx.lineTo(25, 20);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }
}
