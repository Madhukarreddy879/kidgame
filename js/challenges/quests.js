/**
 * Kid Quests & Challenges Manager with 3D-style Floating Compass
 */

import { sounds } from '../engine/audio.js';

export class QuestManager {
  constructor(rewards, particles) {
    this.rewards = rewards;
    this.particles = particles;

    this.activeQuestIndex = 0;
    this.currentProgress = 0;
    this.targetProgress = 1;
    this.targetLocation = null;

    this.questTypes = [
      {
        id: 'balloons',
        icon: '🎈',
        title: 'Pop the Balloons!',
        desc: 'Drive through 5 colorful balloons!',
        targetCount: 5,
        type: 'balloon_popped',
      },
      {
        id: 'soccer',
        icon: '⚽',
        title: 'Soccer Goal Rush!',
        desc: 'Kick a soccer ball into the goal net at Stadium (-1600, 0)!',
        targetCount: 1,
        targetPos: { x: -1600 + 800 + 150, y: 800 },
        type: 'goal_scored',
      },
      {
        id: 'stars',
        icon: '⭐',
        title: 'Star Catcher!',
        desc: 'Collect 6 glowing golden stars!',
        targetCount: 6,
        type: 'star_collected',
      },
      {
        id: 'car_wash',
        icon: '🫧',
        title: 'Bubble Car Wash!',
        desc: 'Drive into Bubble Sparkle Car Wash at (0, -1600)!',
        targetCount: 1,
        targetPos: { x: 800, y: -1600 + 800 },
        type: 'car_wash_visited',
      },
      {
        id: 'rainbow_ring',
        icon: '🌈',
        title: 'Sky Acrobat!',
        desc: 'Launch off a ramp and fly through a floating rainbow ring!',
        targetCount: 1,
        type: 'ring_passed',
      },
      {
        id: 'ice_cream',
        icon: '🍦',
        title: 'Ice Cream Delivery!',
        desc: 'Deliver sweet scoops to Bunny Bella at (1600, 0)!',
        targetCount: 1,
        targetPos: { x: 1600 + 800 + 110, y: 800 + 70 },
        treat: { name: 'Ice Cream', icon: '🍦' },
        type: 'delivery',
      },
      {
        id: 'paint_fun',
        icon: '🎨',
        title: 'Rainbow Tire Artist!',
        desc: 'Turn on Paint Mode and draw colorful tracks!',
        targetCount: 1,
        type: 'paint_drawn',
      },
      {
        id: 'stunt',
        icon: '🚀',
        title: 'Mega Stunt Jump!',
        desc: 'Launch off any ramp into the air!',
        targetCount: 1,
        type: 'ramp_jumped',
      },
      {
        id: 'pizza',
        icon: '🍕',
        title: 'Pizza Express!',
        desc: 'Deliver fresh pizza to Freddy Fox at (-3200, -1600)!',
        targetCount: 1,
        targetPos: { x: -3200 + 800 + 110, y: -1600 + 800 + 70 },
        treat: { name: 'Pizza', icon: '🍕' },
        type: 'delivery',
      },
      {
        id: 'pet_rescue',
        icon: '🐶',
        title: 'Pet Rescue!',
        desc: 'Find a lost pet and drive them safely to Sunny Valley Farm (0,0)!',
        targetCount: 1,
        targetPos: { x: 800, y: 800 },
        type: 'pet_to_farm',
      },
    ];

    this.initQuest(0);
  }

  get currentQuest() {
    return this.questTypes[this.activeQuestIndex];
  }

  initQuest(index) {
    this.activeQuestIndex = index % this.questTypes.length;
    this.currentProgress = 0;
    const q = this.currentQuest;
    this.targetProgress = q.targetCount || 1;
    this.targetLocation = q.targetPos || null;

    const treatPill = document.getElementById('treat-pill');
    const treatIcon = document.getElementById('treat-icon');
    const treatLabel = document.getElementById('treat-label');

    if (q.treat && treatPill) {
      treatPill.style.display = 'flex';
      treatIcon.textContent = q.treat.icon;
      treatLabel.textContent = `Carrying ${q.treat.name}!`;
    } else if (treatPill) {
      treatPill.style.display = 'none';
    }

    this.updateHUD();
  }

  onGameEvent(eventType, eventData, car) {
    const q = this.currentQuest;

    if (q.id === 'balloons' && eventType === 'balloon_popped') {
      this.currentProgress++;
      this.rewards.balloonsPopped++;
      if (this.rewards.balloonsPopped >= 10) {
        this.rewards.unlock('balloon_pop_10');
      }
      this.checkCompletion(car);
    } else if (eventType === 'goal_scored') {
      this.rewards.unlock('soccer_goal');
      if (q.id === 'soccer') {
        this.currentProgress = 1;
        this.checkCompletion(car);
      }
    } else if (eventType === 'ring_passed') {
      this.rewards.unlock('rainbow_ring_flyer');
      if (q.id === 'rainbow_ring') {
        this.currentProgress = 1;
        this.checkCompletion(car);
      }
    } else if (eventType === 'car_washed') {
      this.rewards.unlock('car_wash_clean');
      if (q.id === 'car_wash') {
        this.currentProgress = 1;
        this.checkCompletion(car);
      }
    } else if (q.id === 'paint_fun' && car.isPainting) {
      this.currentProgress = 1;
      this.rewards.unlock('paint_artist');
      this.checkCompletion(car);
    } else if (q.id === 'stars' && eventType === 'star_collected') {
      this.currentProgress++;
      this.rewards.addStars(1);
      this.checkCompletion(car);
    } else if (q.id === 'stunt' && eventType === 'ramp_jumped') {
      this.currentProgress++;
      this.checkCompletion(car);
    } else if (q.id === 'ice_cream' && eventType === 'near_animal' && eventData.name === 'Bunny Bella') {
      this.currentProgress = 1;
      this.rewards.unlock('ice_cream_delivery');
      this.checkCompletion(car);
    } else if (q.id === 'pizza' && eventType === 'near_animal' && eventData.name === 'Freddy Fox') {
      this.currentProgress = 1;
      this.rewards.unlock('pizza_delivery');
      this.checkCompletion(car);
    } else if (eventType === 'near_animal' && eventData.name === 'Barnaby Bear' && car.carriedPet) {
      this.particles.addConfetti(car.x, car.y, 45);
      sounds.playAnimalCheer();
      this.rewards.unlock('pet_rescue');
      car.carriedPet = null;
      if (q.id === 'pet_rescue') {
        this.currentProgress = 1;
        this.checkCompletion(car);
      }
    } else if (eventType === 'star_collected') {
      this.rewards.addStars(1);
    } else if (eventType === 'mushroom_bounced') {
      this.rewards.unlock('mushroom_bounce');
    }

    this.updateHUD();
  }

  checkCompletion(car) {
    if (this.currentProgress >= this.targetProgress) {
      this.completeQuest(car);
    }
  }

  completeQuest(car) {
    sounds.playVictory();
    this.particles.addFireworks(car.x, car.y, 60);
    this.particles.addConfetti(car.x, car.y, 60);

    const bonus = 30;
    this.rewards.addStars(bonus);

    this.showCelebrationBanner('QUEST COMPLETE! 🌟', `+${bonus} Bonus Stars!`);

    setTimeout(() => {
      this.initQuest(this.activeQuestIndex + 1);
    }, 2500);
  }

  showCelebrationBanner(title, sub) {
    const banner = document.getElementById('stunt-banner');
    const titleEl = document.getElementById('stunt-title');
    const subEl = document.getElementById('stunt-sub');
    if (!banner || !titleEl || !subEl) return;

    titleEl.textContent = title;
    subEl.textContent = sub;
    banner.classList.add('show');

    setTimeout(() => {
      banner.classList.remove('show');
    }, 2400);
  }

  updateCompass(car, collectibles) {
    const compassEl = document.getElementById('quest-compass');
    const arrowEl = document.getElementById('compass-arrow');
    const distEl = document.getElementById('compass-dist');
    if (!compassEl || !arrowEl || !distEl) return;

    let targetX = 0;
    let targetY = 0;
    let hasTarget = false;

    if (this.targetLocation) {
      targetX = this.targetLocation.x;
      targetY = this.targetLocation.y;
      hasTarget = true;
    } else {
      const q = this.currentQuest;
      const targetType = q.id === 'balloons' ? 'balloon' : (q.id === 'stars' ? 'star' : (q.id === 'rainbow_ring' ? 'rainbow_ring' : 'ramp'));
      let nearestDist = Infinity;

      for (const item of collectibles.items) {
        if (item.type === targetType) {
          const d = Math.hypot(item.x - car.x, item.y - car.y);
          if (d < nearestDist) {
            nearestDist = d;
            targetX = item.x;
            targetY = item.y;
            hasTarget = true;
          }
        }
      }
    }

    if (hasTarget) {
      compassEl.style.opacity = '1';
      const dx = targetX - car.x;
      const dy = targetY - car.y;
      const angle = Math.atan2(dy, dx);
      const dist = Math.round(Math.hypot(dx, dy) / 10);

      arrowEl.style.transform = `rotate(${angle + Math.PI / 2}rad)`;
      distEl.textContent = `${dist}m`;
    } else {
      compassEl.style.opacity = '0.6';
      distEl.textContent = 'Explore!';
    }
  }

  updateHUD() {
    const q = this.currentQuest;
    const titleEl = document.getElementById('quest-title');
    const descEl = document.getElementById('quest-desc');
    const iconEl = document.getElementById('quest-icon');
    const fillEl = document.getElementById('quest-progress-fill');
    const starCountEl = document.getElementById('star-count');

    if (titleEl) titleEl.textContent = q.title;
    if (descEl) descEl.textContent = q.desc;
    if (iconEl) iconEl.textContent = q.icon;
    if (fillEl) {
      const pct = Math.min(100, Math.round((this.currentProgress / this.targetProgress) * 100));
      fillEl.style.width = `${pct}%`;
    }
    if (starCountEl) {
      starCountEl.textContent = this.rewards.totalStars;
    }
  }
}
