/**
 * Sticker Book, Badges, Trophies & LocalStorage Progress Persistence
 */

export const STICKERS_DATA = [
  { id: 'first_drive', name: 'Ready to Roll!', desc: 'Started your first drive', emoji: '🚗' },
  { id: 'balloon_pop_10', name: 'Balloon Popper', desc: 'Popped 10 colorful balloons', emoji: '🎈' },
  { id: 'star_collector_25', name: 'Star Catcher', desc: 'Collected 25 glowing stars', emoji: '⭐' },
  { id: 'stunt_spin', name: 'Stunt Master', desc: 'Landed a 360° mid-air spin', emoji: '🚀' },
  { id: 'soccer_goal', name: 'Soccer Champion', desc: 'Scored a goal in the soccer net', emoji: '⚽' },
  { id: 'car_wash_clean', name: 'Squeaky Clean', desc: 'Washed your ride in the car wash', emoji: '🫧' },
  { id: 'rainbow_ring_flyer', name: 'Sky Acrobat', desc: 'Jumped through a rainbow ring', emoji: '🌈' },
  { id: 'paint_artist', name: 'Tire Artist', desc: 'Painted colorful tracks on roads', emoji: '🎨' },
  { id: 'ice_cream_delivery', name: 'Ice Cream Chef', desc: 'Delivered sweet scoops', emoji: '🍦' },
  { id: 'pizza_delivery', name: 'Pizza Driver', desc: 'Delivered a hot pizza', emoji: '🍕' },
  { id: 'pet_rescue', name: 'Animal Hero', desc: 'Rescued a lost cute pet', emoji: '🐶' },
  { id: 'speed_turbo', name: 'Speedy Champion', desc: 'Blazed past 80 km/h with turbo', emoji: '⚡' },
  { id: 'mushroom_bounce', name: 'Mushroom Jumper', desc: 'Bounced on a giant mushroom', emoji: '🍄' },
  { id: 'garage_style', name: 'Fashion Driver', desc: 'Customized your ride in the garage', emoji: '👑' },
  { id: 'explorer_5k', name: 'Grand Explorer', desc: 'Traveled across the endless world', emoji: '🗺️' },
];

export class RewardsManager {
  constructor() {
    this.totalStars = 0;
    this.unlockedStickers = new Set();
    this.distanceTraveled = 0;
    this.balloonsPopped = 0;
    this.deliveriesCompleted = 0;
    this.petsRescued = 0;

    this.load();
  }

  load() {
    try {
      const savedStars = localStorage.getItem('kids_car_game_stars');
      if (savedStars) this.totalStars = parseInt(savedStars, 10) || 0;

      const savedStickers = localStorage.getItem('kids_car_game_stickers');
      if (savedStickers) {
        const arr = JSON.parse(savedStickers);
        if (Array.isArray(arr)) {
          this.unlockedStickers = new Set(arr);
        }
      }

      this.unlock('first_drive');
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }

  save() {
    try {
      localStorage.setItem('kids_car_game_stars', this.totalStars.toString());
      localStorage.setItem('kids_car_game_stickers', JSON.stringify(Array.from(this.unlockedStickers)));
    } catch (e) {
      console.warn('LocalStorage save error', e);
    }
  }

  addStars(count = 1) {
    this.totalStars += count;
    this.save();

    if (this.totalStars >= 25) {
      this.unlock('star_collector_25');
    }
    return this.totalStars;
  }

  unlock(stickerId, onUnlockCallback = null) {
    if (!this.unlockedStickers.has(stickerId)) {
      this.unlockedStickers.add(stickerId);
      this.save();
      const sticker = STICKERS_DATA.find(s => s.id === stickerId);
      if (sticker && onUnlockCallback) {
        onUnlockCallback(sticker);
      }
    }
  }

  renderStickerBookUI(containerElement) {
    if (!containerElement) return;
    containerElement.innerHTML = '';

    STICKERS_DATA.forEach(sticker => {
      const isUnlocked = this.unlockedStickers.has(sticker.id);
      const card = document.createElement('div');
      card.className = `sticker-item ${isUnlocked ? 'unlocked' : 'locked'}`;

      card.innerHTML = `
        <div class="sticker-badge">${isUnlocked ? sticker.emoji : '🔒'}</div>
        <div class="sticker-name">${sticker.name}</div>
        <div class="sticker-desc">${sticker.desc}</div>
      `;

      containerElement.appendChild(card);
    });
  }
}
