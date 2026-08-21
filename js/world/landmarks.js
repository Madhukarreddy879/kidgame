/**
 * Vector-drawn Landmarks across the Infinite World with Enhanced Graphics & Size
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
      case 'stadium_goals':
        this.drawSoccerStadium(ctx, landmark, time);
        break;
      case 'car_wash_station':
        this.drawCarWashStation(ctx, landmark, time);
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
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-90, -75, 180, 135, 12);
    ctx.fill();
    ctx.stroke();

    // Barn Roof
    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.moveTo(-105, -75);
    ctx.lineTo(0, -140);
    ctx.lineTo(105, -75);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // White Barn X doors
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.strokeRect(-38, -15, 76, 75);
    ctx.beginPath();
    ctx.moveTo(-38, -15);
    ctx.lineTo(38, 60);
    ctx.moveTo(38, -15);
    ctx.lineTo(-38, 60);
    ctx.stroke();

    // Silo on side
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.roundRect(100, -90, 50, 150, 14);
    ctx.fill();

    // Farm Animal emoji badges
    ctx.font = '54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🐮', -150, 30);
    ctx.fillText('🐷', 165, 30);

    // Name sign
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 22px "Fredoka", sans-serif';
    ctx.fillText('🚜 Sunny Valley Farm', 0, 95);
  }

  static drawIceCreamShop(ctx, landmark, time) {
    // Pastel Pink / Mint Shop
    ctx.fillStyle = '#fbcfe8';
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-100, -60, 200, 120, 18);
    ctx.fill();
    ctx.stroke();

    // Striped Awning
    const stripes = 7;
    const w = 200 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#ec4899' : '#ffffff';
      ctx.fillRect(-100 + i * w, -75, w, 26);
    }

    // Giant Ice cream cone on roof
    ctx.font = '76px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🍨', 0, -95);

    // Title text
    ctx.fillStyle = '#be185d';
    ctx.font = 'bold 22px "Fredoka", sans-serif';
    ctx.fillText('🍦 Rainbow Scoops', 0, 90);
  }

  static drawSoccerStadium(ctx, landmark, time) {
    // Soccer Field Turf Lines
    ctx.fillStyle = '#15803d';
    ctx.fillRect(-180, -110, 360, 220);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(-170, -100, 340, 200);

    // Center Line & Circle
    ctx.beginPath();
    ctx.moveTo(0, -100);
    ctx.lineTo(0, 100);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.stroke();

    // Stadium Banner
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚽ Kids Soccer Stadium ⚽', 0, -125);
  }

  static drawCarWashStation(ctx, landmark, time) {
    // Car Wash Canopy
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-120, -70, 240, 140, 16);
    ctx.fill();
    ctx.stroke();

    // Rotating Foam Brushes
    const brushAngle = time * 4;
    ctx.save();
    ctx.translate(-70, 0);
    ctx.rotate(brushAngle);
    ctx.font = '48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🫧', 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(70, 0);
    ctx.rotate(-brushAngle);
    ctx.font = '48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🫧', 0, 0);
    ctx.restore();

    // Title text
    ctx.fillStyle = '#0369a1';
    ctx.font = 'bold 22px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🧼 Bubble Sparkle Car Wash', 0, 105);
  }

  static drawLighthouse(ctx, landmark, time) {
    const beamAngle = time * 0.8;

    // Light beam
    ctx.save();
    ctx.translate(0, -120);
    ctx.rotate(beamAngle);
    const grad = ctx.createRadialGradient(0, 0, 15, 0, 0, 320);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
    grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 320, -0.4, 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Tower Body
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-40, 30);
    ctx.lineTo(-24, -110);
    ctx.lineTo(24, -110);
    ctx.lineTo(40, 30);
    ctx.closePath();
    ctx.fill();

    // Red Stripes
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-30, -85, 60, 28);
    ctx.fillRect(-36, -30, 72, 30);

    // Lantern Room
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -118, 18, 0, Math.PI * 2);
    ctx.fill();

    // Dome
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, -130, 20, Math.PI, 0);
    ctx.fill();

    ctx.font = '36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌊', -70, 30);
    ctx.fillText('🌊', 70, 30);
  }

  static drawStuntArena(ctx, landmark, time) {
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 150, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '76px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎪', 0, 0);

    const flagBounce = Math.sin(time * 4) * 6;
    ctx.font = '38px sans-serif';
    ctx.fillText('🚩', -120, -120 + flagBounce);
    ctx.fillText('🏁', 120, -120 - flagBounce);
    ctx.fillText('🚀', 0, 150);
  }

  static drawWindmill(ctx, landmark, time) {
    ctx.fillStyle = '#fed7aa';
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-35, 40);
    ctx.lineTo(-20, -60);
    ctx.lineTo(20, -60);
    ctx.lineTo(35, 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rotating Sails
    ctx.save();
    ctx.translate(0, -60);
    ctx.rotate(time * 1.5);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 5;
    ctx.fillStyle = '#ffffff';

    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(60, 0);
      ctx.stroke();

      ctx.fillRect(15, -10, 42, 20);
      ctx.strokeRect(15, -10, 42, 20);
    }
    ctx.restore();

    ctx.font = '30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌷🌸🌷', 0, 58);
  }

  static drawDinoPark(ctx, landmark, time) {
    const nod = Math.sin(time * 2) * 6;
    ctx.font = '86px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🦕', 0, nod);

    ctx.fillStyle = '#166534';
    ctx.font = 'bold 22px "Fredoka", sans-serif';
    ctx.fillText('🌴 Dino Safari Park', 0, 70);
  }

  static drawPizzaDiner(ctx, landmark, time) {
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-85, -50, 170, 100, 14);
    ctx.fill();
    ctx.stroke();

    // Giant Pizza on roof
    ctx.font = '68px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🍕', 0, -70);

    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 22px "Fredoka", sans-serif';
    ctx.fillText("🍕 Luigi's Pizza", 0, 78);
  }

  static drawGenericBuilding(ctx, landmark) {
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(-50, -50, 100, 100, 10);
    ctx.fill();
  }
}
