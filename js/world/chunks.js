/**
 * Procedural Endless Chunk Generator with Varied Biomes, Seamless Roads, Ramps & Props
 */

import { LandmarkRenderer } from './landmarks.js';

export const CHUNK_SIZE = 1400;

// Fast integer hash for deterministic procedural generation
export function hashCoord(cx, cy) {
  let h = (cx * 73856093) ^ (cy * 19349663);
  h = (h ^ (h >>> 16)) * 0x45d9f3b;
  h = (h ^ (h >>> 16)) * 0x45d9f3b;
  h = (h ^ (h >>> 16));
  return (h >>> 0);
}

export function createRNG(seed) {
  let s = seed || 1234567;
  return function() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const BIOMES = {
  meadow: {
    name: 'Sunny Meadow',
    groundColor: '#58b368',
    altGroundColor: '#51a35f',
    roadColor: '#334155',
    roadLineColor: '#facc15',
    treeType: 'apple_tree',
    propColors: ['#ff477e', '#ffbe0b', '#06d6a0'],
  },
  candyland: {
    name: 'Candy Mountain',
    groundColor: '#fbcfe8',
    altGroundColor: '#f9a8d4',
    roadColor: '#ec4899',
    roadLineColor: '#ffffff',
    treeType: 'cotton_candy',
    propColors: ['#ff007f', '#a855f7', '#38bdf8'],
  },
  beach: {
    name: 'Sunny Beach',
    groundColor: '#fde047',
    altGroundColor: '#facc15',
    roadColor: '#78716c',
    roadLineColor: '#ffffff',
    treeType: 'palm_tree',
    propColors: ['#0284c7', '#06d6a0', '#f97316'],
  },
  toytown: {
    name: 'Toy Town',
    groundColor: '#93c5fd',
    altGroundColor: '#60a5fa',
    roadColor: '#1e293b',
    roadLineColor: '#fde047',
    treeType: 'toy_block',
    propColors: ['#ef4444', '#3b82f6', '#10b981'],
  },
  snowland: {
    name: 'Snowy Wonder',
    groundColor: '#e0f2fe',
    altGroundColor: '#bae6fd',
    roadColor: '#475569',
    roadLineColor: '#38bdf8',
    treeType: 'pine_tree',
    propColors: ['#38bdf8', '#818cf8', '#ec4899'],
  }
};

const BIOME_KEYS = ['meadow', 'candyland', 'beach', 'toytown', 'snowland'];

export class Chunk {
  constructor(cx, cy) {
    this.cx = cx;
    this.cy = cy;
    this.worldX = cx * CHUNK_SIZE;
    this.worldY = cy * CHUNK_SIZE;
    this.seed = hashCoord(cx, cy);

    // Pick biome deterministically based on coordinates
    const biomeIdx = Math.abs((cx * 3 + cy * 7) % BIOME_KEYS.length);
    this.biomeKey = BIOME_KEYS[biomeIdx];
    this.biome = BIOMES[this.biomeKey];

    this.trees = [];
    this.decorations = [];
    this.roads = [];
    this.collectibles = [];
    this.animals = [];
    this.landmarks = [];

    this.generate();
  }

  generate() {
    const rng = createRNG(this.seed);
    const half = CHUNK_SIZE / 2;

    // 1. Check if this chunk hosts a special Landmark
    const landmarkKey = getSpecialLandmark(this.cx, this.cy);
    if (landmarkKey) {
      this.landmarks.push({
        type: landmarkKey,
        x: this.worldX + half,
        y: this.worldY + half,
      });

      // Farm has lost pet goal & friendly animals
      if (landmarkKey === 'farm') {
        this.animals.push({
          name: 'Barnaby Bear',
          emoji: '🐻',
          wantsEmoji: '🍎',
          x: this.worldX + half - 90,
          y: this.worldY + half + 60,
        });
      } else if (landmarkKey === 'ice_cream_shop') {
        this.animals.push({
          name: 'Bunny Bella',
          emoji: '🐰',
          wantsEmoji: '🍦',
          x: this.worldX + half + 80,
          y: this.worldY + half + 50,
        });
      } else if (landmarkKey === 'pizza_diner') {
        this.animals.push({
          name: 'Freddy Fox',
          emoji: '🦊',
          wantsEmoji: '🍕',
          x: this.worldX + half + 80,
          y: this.worldY + half + 50,
        });
      }
    }

    // 2. Generate Road Segments
    // Main cross roads connecting every chunk seamlessly
    const roadW = 110;
    const hasHorizontalRoad = true;
    const hasVerticalRoad = (this.cx + this.cy) % 2 === 0 || this.landmarks.length > 0;

    if (hasHorizontalRoad) {
      this.roads.push({
        type: 'horizontal',
        x: this.worldX,
        y: this.worldY + half - roadW / 2,
        w: CHUNK_SIZE,
        h: roadW,
      });
    }

    if (hasVerticalRoad) {
      this.roads.push({
        type: 'vertical',
        x: this.worldX + half - roadW / 2,
        y: this.worldY,
        w: roadW,
        h: CHUNK_SIZE,
      });
    }

    // Roundabout / Stunt circle in intersection
    if (hasHorizontalRoad && hasVerticalRoad && this.landmarks.length === 0) {
      this.roads.push({
        type: 'roundabout',
        x: this.worldX + half,
        y: this.worldY + half,
        radius: 130,
      });
    }

    // 3. Generate Trees, Rocks, Flowers
    const numProps = 12 + Math.floor(rng() * 10);
    for (let i = 0; i < numProps; i++) {
      const px = this.worldX + 80 + rng() * (CHUNK_SIZE - 160);
      const py = this.worldY + 80 + rng() * (CHUNK_SIZE - 160);

      // Keep trees away from roads
      if (Math.abs(py - (this.worldY + half)) < roadW * 0.8 && hasHorizontalRoad) continue;
      if (Math.abs(px - (this.worldX + half)) < roadW * 0.8 && hasVerticalRoad) continue;

      this.trees.push({
        x: px,
        y: py,
        size: 26 + rng() * 18,
        type: this.biome.treeType,
        subType: Math.floor(rng() * 3),
      });
    }

    // 4. Generate Interactive Collectibles, Ramps, Balloons, Stars, Boost Pads
    if (this.landmarks.length === 0) {
      // Speed Boost Pad on road
      if (hasHorizontalRoad && rng() > 0.4) {
        this.collectibles.push({
          type: 'boost_pad',
          x: this.worldX + 300 + rng() * (CHUNK_SIZE - 600),
          y: this.worldY + half,
          angle: 0,
          radius: 35,
        });
      }

      // Stunt Jump Ramp
      if (rng() > 0.35) {
        const rx = this.worldX + 250 + rng() * (CHUNK_SIZE - 500);
        const ry = this.worldY + (rng() > 0.5 ? half - 220 : half + 220);
        const rAngle = rng() * Math.PI * 2;
        this.collectibles.push({
          type: 'ramp',
          x: rx,
          y: ry,
          angle: rAngle,
          jumpPower: 1.35,
          radius: 40,
        });

        // Add stars in air after ramp
        for (let s = 1; s <= 4; s++) {
          this.collectibles.push({
            type: 'star',
            x: rx + Math.cos(rAngle) * (s * 55),
            y: ry + Math.sin(rAngle) * (s * 55),
            radius: 24,
          });
        }
      }

      // Floating Balloons bunches
      const numBalloonClusters = 1 + Math.floor(rng() * 2);
      for (let b = 0; b < numBalloonClusters; b++) {
        const bx = this.worldX + 200 + rng() * (CHUNK_SIZE - 400);
        const by = this.worldY + 200 + rng() * (CHUNK_SIZE - 400);
        const colors = ['#ff007f', '#ffbe0b', '#06d6a0', '#00b4d8', '#8338ec', '#fb5607'];
        for (let k = 0; k < 4; k++) {
          this.collectibles.push({
            type: 'balloon',
            x: bx + (rng() - 0.5) * 80,
            y: by + (rng() - 0.5) * 80,
            color: colors[Math.floor(rng() * colors.length)],
            radius: 22,
          });
        }
      }

      // Bouncy Mushrooms
      if (rng() > 0.5) {
        this.collectibles.push({
          type: 'bouncy_mushroom',
          x: this.worldX + 180 + rng() * (CHUNK_SIZE - 360),
          y: this.worldY + 180 + rng() * (CHUNK_SIZE - 360),
          color: this.biome.propColors[Math.floor(rng() * this.biome.propColors.length)],
          radius: 32,
        });
      }

      // Mud Puddles in meadow / beach
      if (rng() > 0.6) {
        this.collectibles.push({
          type: 'mud_puddle',
          x: this.worldX + 200 + rng() * (CHUNK_SIZE - 400),
          y: this.worldY + 200 + rng() * (CHUNK_SIZE - 400),
          radius: 40 + rng() * 20,
          rotation: rng() * Math.PI,
        });
      }

      // Lost Pet roaming
      if (rng() > 0.75) {
        const petEmojis = ['🐶', '🐱', '🐣', '🐰', '🐼'];
        this.collectibles.push({
          type: 'lost_pet',
          petEmoji: petEmojis[Math.floor(rng() * petEmojis.length)],
          x: this.worldX + 250 + rng() * (CHUNK_SIZE - 500),
          y: this.worldY + 250 + rng() * (CHUNK_SIZE - 500),
          radius: 30,
        });
      }
    }
  }

  renderGround(ctx) {
    // 1. Fill Biome Base Ground
    ctx.fillStyle = this.biome.groundColor;
    ctx.fillRect(this.worldX, this.worldY, CHUNK_SIZE, CHUNK_SIZE);

    // Decorative grass tufts / sand dunes / snow patches
    ctx.fillStyle = this.biome.altGroundColor;
    const rng = createRNG(this.seed + 99);
    for (let i = 0; i < 8; i++) {
      const gx = this.worldX + rng() * CHUNK_SIZE;
      const gy = this.worldY + rng() * CHUNK_SIZE;
      const gr = 30 + rng() * 40;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Draw Roads
    for (const road of this.roads) {
      if (road.type === 'horizontal') {
        // Road Asphalt
        ctx.fillStyle = this.biome.roadColor;
        ctx.fillRect(road.x, road.y, road.w, road.h);

        // Road Curbs
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(road.x, road.y, road.w, 4);
        ctx.fillRect(road.x, road.y + road.h - 4, road.w, 4);

        // Dashed Centerline
        ctx.strokeStyle = this.biome.roadLineColor;
        ctx.lineWidth = 4;
        ctx.setLineDash([26, 26]);
        ctx.beginPath();
        ctx.moveTo(road.x, road.y + road.h / 2);
        ctx.lineTo(road.x + road.w, road.y + road.h / 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (road.type === 'vertical') {
        ctx.fillStyle = this.biome.roadColor;
        ctx.fillRect(road.x, road.y, road.w, road.h);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(road.x, road.y, 4, road.h);
        ctx.fillRect(road.x + road.w - 4, road.y, 4, road.h);

        ctx.strokeStyle = this.biome.roadLineColor;
        ctx.lineWidth = 4;
        ctx.setLineDash([26, 26]);
        ctx.beginPath();
        ctx.moveTo(road.x + road.w / 2, road.y);
        ctx.lineTo(road.x + road.w / 2, road.y + road.h);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (road.type === 'roundabout') {
        ctx.fillStyle = this.biome.roadColor;
        ctx.beginPath();
        ctx.arc(road.x, road.y, road.radius, 0, Math.PI * 2);
        ctx.fill();

        // Inner grass island
        ctx.fillStyle = this.biome.groundColor;
        ctx.beginPath();
        ctx.arc(road.x, road.y, road.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();

        // Roundabout flower or fountain in center
        ctx.font = '28px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⛲', road.x, road.y);
      }
    }
  }

  renderProps(ctx, time = 0) {
    // 1. Draw Trees / Rocks
    for (const tree of this.trees) {
      ctx.save();
      ctx.translate(tree.x, tree.y);

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
      ctx.beginPath();
      ctx.ellipse(4, 8, tree.size * 0.7, tree.size * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      if (tree.type === 'apple_tree') {
        // Tree Trunk
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-5, 0, 10, 18);

        // Foliage
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.arc(0, -tree.size * 0.4, tree.size, 0, Math.PI * 2);
        ctx.fill();

        // Apples
        ctx.fillStyle = '#ef4444';
        [[-8, -tree.size * 0.5], [6, -tree.size * 0.7], [0, -tree.size * 0.2]].forEach(([ax, ay]) => {
          ctx.beginPath();
          ctx.arc(ax, ay, 4, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (tree.type === 'cotton_candy') {
        // Pink / Blue cotton candy tree
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-4, 0, 8, 20);

        ctx.fillStyle = tree.subType === 0 ? '#f472b6' : (tree.subType === 1 ? '#38bdf8' : '#c084fc');
        ctx.beginPath();
        ctx.arc(0, -tree.size * 0.5, tree.size * 1.1, 0, Math.PI * 2);
        ctx.fill();
      } else if (tree.type === 'palm_tree') {
        // Palm trunk
        ctx.strokeStyle = '#a16207';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, 10);
        ctx.quadraticCurveTo(8, -10, 0, -30);
        ctx.stroke();

        // Palm leaves
        ctx.fillStyle = '#22c55e';
        for (let a = 0; a < 6; a++) {
          ctx.save();
          ctx.translate(0, -30);
          ctx.rotate((a * Math.PI) / 3);
          ctx.beginPath();
          ctx.ellipse(14, 0, 16, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (tree.type === 'pine_tree') {
        // Snow Pine Tree
        ctx.fillStyle = '#5c2c16';
        ctx.fillRect(-4, 0, 8, 16);

        ctx.fillStyle = '#065f46';
        for (let l = 0; l < 3; l++) {
          ctx.beginPath();
          const yBase = -l * 12;
          const w = tree.size * (1.1 - l * 0.25);
          ctx.moveTo(0, yBase - 18);
          ctx.lineTo(w, yBase);
          ctx.lineTo(-w, yBase);
          ctx.closePath();
          ctx.fill();
        }

        // Snow top
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, -42, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Toy Town Blocks
        ctx.fillStyle = tree.subType === 0 ? '#ef4444' : '#3b82f6';
        ctx.beginPath();
        ctx.roundRect(-tree.size * 0.6, -tree.size * 0.6, tree.size * 1.2, tree.size * 1.2, 6);
        ctx.fill();
      }

      ctx.restore();
    }

    // 2. Draw Special Landmarks
    for (const landmark of this.landmarks) {
      LandmarkRenderer.drawLandmark(ctx, landmark, time);
    }
  }
}

// Special Landmark coordinate lookup
export function getSpecialLandmark(cx, cy) {
  if (cx === 0 && cy === 0) return 'farm';
  if (cx === 1 && cy === 0) return 'ice_cream_shop';
  if (cx === 0 && cy === 1) return 'stunt_arena';
  if (cx === 2 && cy === -1) return 'lighthouse';
  if (cx === -1 && cy === 2) return 'dino_park';
  if (cx === -2 && cy === -1) return 'pizza_diner';
  if (cx === 1 && cy === -2) return 'windmill';
  return null;
}
