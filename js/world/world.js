/**
 * Infinite World Manager: Dynamic Chunk Streaming, Time-of-Day Lighting & Weather
 */

import { Chunk, CHUNK_SIZE } from './chunks.js';

export const TIME_OF_DAY = {
  DAY: { id: 'day', name: 'Sunny Day', icon: '☀️', ambientColor: 'rgba(0, 0, 0, 0)' },
  SUNSET: { id: 'sunset', name: 'Golden Sunset', icon: '🌅', ambientColor: 'rgba(249, 115, 22, 0.18)' },
  NIGHT: { id: 'night', name: 'Starry Night', icon: '🌙', ambientColor: 'rgba(15, 23, 42, 0.65)' },
};

export class WorldManager {
  constructor(collectiblesManager) {
    this.collectibles = collectiblesManager;
    this.chunks = new Map(); // key "cx,cy" -> Chunk instance
    this.currentTimeIndex = 0;
    this.timeKeys = [TIME_OF_DAY.DAY, TIME_OF_DAY.SUNSET, TIME_OF_DAY.NIGHT];
    this.time = 0;
  }

  get currentTime() {
    return this.timeKeys[this.currentTimeIndex];
  }

  toggleTimeOfDay() {
    this.currentTimeIndex = (this.currentTimeIndex + 1) % this.timeKeys.length;
    return this.currentTime;
  }

  update(dt, camera) {
    this.time += dt;

    // Determine which chunks are visible inside camera bounds
    const bounds = camera.getViewportBounds(200);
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

          // Populate collectibles from this chunk into global manager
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

    // Unload distant chunks to save memory
    for (const [key, chunk] of this.chunks.entries()) {
      if (!neededKeys.has(key)) {
        // Keep chunks within a 2-chunk radius of camera
        const [cx, cy] = key.split(',').map(Number);
        const centerCX = Math.floor(camera.x / CHUNK_SIZE);
        const centerCY = Math.floor(camera.y / CHUNK_SIZE);

        if (Math.abs(cx - centerCX) > 3 || Math.abs(cy - centerCY) > 3) {
          // Remove items belonging to this chunk
          this.collectibles.items = this.collectibles.items.filter(it => it._chunkKey !== key);
          this.collectibles.animalFriends = this.collectibles.animalFriends.filter(af => af._chunkKey !== key);
          this.chunks.delete(key);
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
  }

  renderLighting(ctx, canvas, car, camera) {
    const current = this.currentTime;
    if (current.id === 'day') return;

    ctx.save();
    // Night / Sunset ambient darkness overlay
    ctx.fillStyle = current.ambientColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // If Night, draw glowing headlights cone emanating from player car
    if (current.id === 'night') {
      const screenCar = camera.worldToScreen(car.x, car.y);
      const angle = car.angle;

      ctx.save();
      ctx.translate(screenCar.x, screenCar.y);
      ctx.rotate(angle);

      // Light beam gradient
      const lightGrad = ctx.createRadialGradient(0, 0, 20, 180, 0, 240);
      lightGrad.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
      lightGrad.addColorStop(0.6, 'rgba(254, 240, 138, 0.15)');
      lightGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');

      ctx.fillStyle = lightGrad;
      ctx.beginPath();
      ctx.moveTo(15, -12);
      ctx.lineTo(240, -90);
      ctx.lineTo(240, 90);
      ctx.lineTo(15, 12);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }
}
