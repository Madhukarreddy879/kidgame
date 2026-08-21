# 🚗 Kids Infinite Car Adventure ⭐

A vibrant, cheerful open-world 2D car game with an unlimited procedural canvas, fun kid-friendly mini-challenges, vehicle customizer, Web Audio SFX, and full touch & keyboard controls.

Built with pure vanilla HTML5 Canvas, modern JavaScript (ES Modules), and CSS3 with **zero build step and zero dependencies**. Ready for **1-click instant deployment on Cloudflare Pages**!

---

## 🌟 Game Highlights

- **♾️ Unlimited Procedural Canvas**: Endless seamless world chunks generated on the fly. Explore diverse biomes:
  - 🌾 *Sunny Meadow* (green grass, apple orchards, dirt & asphalt roads, bouncing mushrooms)
  - 🏖️ *Sunny Beach* (golden sands, palm trees, ocean coast)
  - 🍭 *Candy Mountain* (pastel pink grounds, cotton candy trees, rainbow crossings)
  - 🧸 *Toy Town* (colorful toy block buildings, roundabouts with fountains)
  - ❄️ *Snowy Wonder* (pine trees, smooth drifting ice patches)
- **🎯 Fun Kid-Friendly Challenges**:
  - 🎈 *Balloon Popper Blitz*: Pop colorful clusters of balloons for instant pop celebrations!
  - 🍦 *Ice Cream & Pizza Delivery*: Pick up delicious treats and follow the floating 3D bouncing compass arrow to hungry animal friends (Bunny Bella, Freddy Fox, Barnaby Bear)!
  - ⭐ *Star Catcher*: Collect sparkling stars scattered across ramps and secret trails.
  - 🚀 *Mega Stunt Jump*: Launch off ramps, do 360° mid-air spins, and land for high-flying confetti fireworks!
  - 🐶 *Pet Rescue*: Pick up lost puppies and kittens wandering the map and bring them safely home to *Sunny Valley Farm*!
  - 🍄 *Mushroom Bouncers*: Hit giant polka-dot mushrooms for high-flying elastic bounces!
- **🚙 Garage & Customizer**:
  - **7 Vehicles**: Speedy Roadster, Monster Truck, Ice Cream Van, Police Cruiser, Fire Engine, School Bus, and Rocket Kart.
  - **9 Vibrant Paint Colors**: Cherry Red, Electric Blue, Sun Yellow, Bubblegum Pink, and more.
  - **Roof Accessories**: Rubber Duck 🦆, Golden Crown 👑, Giant Donut 🍩, Police Siren 🚨, Propeller 🚁, Cake 🎂, Dino Spikes 🦕.
  - **5 Goofy Horns**: Classic Beep, Duck Quack, Spring Boing, Fanfare Trumpet, and Police Siren.
- **🏆 Sticker Book & Trophies**:
  - Unlockable sticker badges stored persistently in browser `localStorage`.
- **🔊 100% Procedural Web Audio**:
  - Realistic engine hum that changes pitch with vehicle speed, tire squeals, balloon pops, star chimes, celebration fanfares, and soft background melodies—zero missing asset issues!
- **📱 Cross-Platform Controls**:
  - **Keyboard**: `WASD` / `Arrow Keys` to drive, `Space` to Honk / Jump, `Shift` for Turbo Boost, `R` to Flip Upright.
  - **Mobile / Tablet**: Ergonomic on-screen steering buttons, large Gas / Brake pedals, Quick Honk & Boost buttons.
  - **Gamepad**: Full analog gamepad controller support.

---

## 🚀 How to Deploy on Cloudflare Pages

Because this project is a zero-build static web application, it can be deployed directly to Cloudflare Pages in less than a minute.

### Option 1: Direct Upload (Drag and Drop in Browser)
1. Log in to your [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Navigate to **Compute (Workers & Pages)** > **Create application** > **Pages** tab.
3. Select **Upload assets**.
4. Give your project a name (e.g. `kids-car-adventure`).
5. Drag and drop the `Game` folder (or a `.zip` containing `index.html`, `style.css`, `js/`, and `_headers`).
6. Click **Deploy site**! Your game is now live globally on a free `*.pages.dev` subdomain with HTTPS and CDN caching.

### Option 2: Deploy with Git (GitHub / GitLab)
1. Push this folder to a GitHub repository.
2. In Cloudflare Dashboard, go to **Pages** > **Connect to Git**.
3. Select your repository.
4. Set the build settings:
   - **Framework preset**: `None`
   - **Build command**: *(Leave blank)*
   - **Build output directory**: *(Leave blank or `/`)*
5. Click **Save and Deploy**. Cloudflare Pages will automatically deploy every time you push updates!

---

## 💻 Local Development / Testing

To play or test locally, open the folder with any static web server:

### Using Python:
```bash
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

### Using Node / npx:
```bash
npx serve .
```

---

## 📁 File Structure

```
d:/Game/
├── index.html              # HTML structure, UI overlays, HUD, modals & touch buttons
├── style.css               # Playful styling, animations & responsive controls
├── _headers                # Cloudflare Pages caching & security headers
├── README.md               # Documentation & deployment guide
└── js/
    ├── main.js             # Main game loop, canvas setup, UI event handlers
    ├── engine/
    │   ├── audio.js        # Web Audio API synthesizer for SFX & music
    │   ├── camera.js       # Smooth follow camera with zoom & shake
    │   └── input.js        # Keyboard, touch & gamepad input coordinator
    ├── entities/
    │   ├── car.js          # Player car physics, drift, jump stunts & vector skins
    │   ├── collectibles.js # Stars, balloons, boost pads, ramps & animals
    │   └── particles.js    # Tire skid marks, smoke, confetti & sparkles
    ├── world/
    │   ├── chunks.js       # Infinite procedural chunk generator & biomes
    │   ├── landmarks.js    # Landmarks (Farm, Ice Cream Parlor, Castle, Lighthouse)
    │   └── world.js        # Dynamic chunk streamer & day/night lighting
    └── challenges/
        ├── quests.js       # Kid challenges, progress tracking & compass arrow
        └── rewards.js      # Sticker book, trophies & LocalStorage save
```

---

## 🎮 Controls Summary

| Action | Desktop Keyboard | Mobile / Tablet Touch |
| :--- | :--- | :--- |
| **Accelerate / Drive** | `W` or `↑` | **GAS** button 🚀 |
| **Brake / Reverse** | `S` or `↓` | **BRAKE** button 🛑 |
| **Steer Left / Right** | `A` / `D` or `←` / `→` | **◀ / ▶** buttons |
| **Honk Horn** | `Space` | **HONK** button 📢 |
| **Turbo Boost** | `Shift` or `B` | **BOOST** button ⚡ |
| **Flip Upright / Reset** | `R` | Garage Reset |
| **Garage & Customizer** | Click `🚗 Garage` | Tap `🚗 Garage` |
| **Sticker Book** | Click `🏆 Stickers` | Tap `🏆 Stickers` |
| **Day / Night Toggle** | Click `☀️` | Tap `☀️` |
| **Mute / Unmute** | Click `🔊` | Tap `🔊` |
