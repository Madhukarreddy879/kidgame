/**
 * Vector-drawn Landmarks across the Infinite World
 */

export class LandmarkRenderer {
  static drawLandmark(ctx, landmark, time = 0) {
    ctx.save();
    ctx.translate(landmark.x, landmark.y);

    switch (landmark.type) {
      case 'farm':
        this.drawFarm(ctx, landmark, time);
        break;
      case 'ice_cream_shop':
        this.drawIceCreamShop(ctx, landmark, time);
        break;
      case 'lighthouse':
        this.drawLighthouse(ctx, landmark, time);
        break;
      case 'stunt_arena':
        this.drawStuntArena(ctx, landmark, time);
        break;
      case 'windmill':
        this.drawWindmill(ctx, landmark, time);
        break;
      case 'dino_park':
        this.drawDinoPark(ctx, landmark, time);
        break;
      case 'pizza_diner':
        this.drawPizzaDiner(ctx, landmark, time);
        break;
      default:
        this.drawGenericBuilding(ctx, landmark);
        break;
    }

    ctx.restore();
  }

  static drawFarm(ctx, landmark, time) {
    // Red Barn
    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-60, -50, 120, 90, 8);
    ctx.fill();
    ctx.stroke();

    // Barn Roof
    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.moveTo(-70, -50);
    ctx.lineTo(0, -95);
    ctx.lineTo(70, -50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // White Barn X doors
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(-25, -10, 50, 50);
    ctx.beginPath();
    ctx.moveTo(-25, -10);
    ctx.lineTo(25, 40);
    ctx.moveTo(25, -10);
    ctx.lineTo(-25, 40);
    ctx.stroke();

    // Silo on side
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.roundRect(65, -60, 35, 100, 10);
    ctx.fill();

    // Farm Animal emoji badge
    ctx.font = '36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🐮', -100, 20);
    ctx.fillText('🐷', 110, 20);

    // Name sign
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 16px "Fredoka", sans-serif';
    ctx.fillText('🚜 Sunny Valley Farm', 0, 64);
  }

  static drawIceCreamShop(ctx, landmark, time) {
    // Pastel Pink / Mint Shop
    ctx.fillStyle = '#fbcfe8';
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-70, -40, 140, 80, 12);
    ctx.fill();
    ctx.stroke();

    // Striped Awning
    const stripes = 7;
    const w = 140 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#ec4899' : '#ffffff';
      ctx.fillRect(-70 + i * w, -50, w, 18);
    }

    // Giant Ice cream cone on roof
    ctx.font = '54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🍨', 0, -65);

    // Title text
    ctx.fillStyle = '#be185d';
    ctx.font = 'bold 16px "Fredoka", sans-serif';
    ctx.fillText('🍦 Rainbow Scoops', 0, 60);
  }

  static drawLighthouse(ctx, landmark, time) {
    // Seaside Lighthouse Tower
    const beamAngle = time * 0.8;

    // Glowing rotating light beam
    ctx.save();
    ctx.translate(0, -90);
    ctx.rotate(beamAngle);
    const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, 220);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.7)');
    grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 220, -0.35, 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Tower Body (Red & White stripes)
    const towerH = 100;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-30, 20);
    ctx.lineTo(-18, -80);
    ctx.lineTo(18, -80);
    ctx.lineTo(30, 20);
    ctx.closePath();
    ctx.fill();

    // Red Stripes
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-22, -60, 44, 20);
    ctx.fillRect(-27, -20, 54, 22);

    // Lantern Room
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -85, 14, 0, Math.PI * 2);
    ctx.fill();

    // Dome Cap
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, -95, 16, Math.PI, 0);
    ctx.fill();

    // Base Rocks
    ctx.font = '28px sans-serif';
    ctx.fillText('🌊', -50, 20);
    ctx.fillText('🌊', 50, 20);
  }

  static drawStuntArena(ctx, landmark, time) {
    // Stadium Track Circle
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, 110, 0, Math.PI * 2);
    ctx.stroke();

    // Center Big Star / Logo
    ctx.font = '54px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎪', 0, 0);

    // Flags
    const flagBounce = Math.sin(time * 4) * 5;
    ctx.font = '28px sans-serif';
    ctx.fillText('🚩', -90, -90 + flagBounce);
    ctx.fillText('🏁', 90, -90 - flagBounce);
    ctx.fillText('🚀', 0, 110);
  }

  static drawWindmill(ctx, landmark, time) {
    // Windmill Base
    ctx.fillStyle = '#fed7aa';
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-25, 30);
    ctx.lineTo(-15, -45);
    ctx.lineTo(15, -45);
    ctx.lineTo(25, 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rotating Sails
    ctx.save();
    ctx.translate(0, -45);
    ctx.rotate(time * 1.5);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 4;
    ctx.fillStyle = '#ffffff';

    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(45, 0);
      ctx.stroke();

      ctx.fillRect(10, -8, 32, 16);
      ctx.strokeRect(10, -8, 32, 16);
    }
    ctx.restore();

    // Flower Bed
    ctx.font = '22px sans-serif';
    ctx.fillText('🌷🌸🌷', 0, 42);
  }

  static drawDinoPark(ctx, landmark, time) {
    // Huge friendly green dinosaur statue
    const nod = Math.sin(time * 2) * 4;
    ctx.font = '64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🦕', 0, nod);

    ctx.fillStyle = '#166534';
    ctx.font = 'bold 16px "Fredoka", sans-serif';
    ctx.fillText('🌴 Dino Safari Park', 0, 50);
  }

  static drawPizzaDiner(ctx, landmark, time) {
    // Retro Diner
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-60, -35, 120, 70, 10);
    ctx.fill();
    ctx.stroke();

    // Giant Pizza on roof
    ctx.font = '50px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🍕', 0, -50);

    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 16px "Fredoka", sans-serif';
    ctx.fillText("🍕 Luigi's Pizza", 0, 54);
  }

  static drawGenericBuilding(ctx, landmark) {
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(-40, -40, 80, 80, 8);
    ctx.fill();
  }
}
