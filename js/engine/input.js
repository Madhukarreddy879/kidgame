/**
 * Unified Input Manager - Desktop Keyboard, Touch Screen & Gamepad Support
 */

export class InputManager {
  constructor() {
    this.keys = {};
    this.touchState = {
      gas: false,
      brake: false,
      left: false,
      right: false,
      horn: false,
      boost: false,
      paint: false,
    };

    this.hornJustPressed = false;
    this.resetJustPressed = false;
    this.boostJustPressed = false;
    this.paintJustPressed = false;

    this.setupKeyboard();
    this.setupTouchControls();
  }

  setupKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === 'Space' && !this.keys['Space']) {
        this.hornJustPressed = true;
      }
      if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyB') && !this.keys['ShiftLeft']) {
        this.boostJustPressed = true;
      }
      if (e.code === 'KeyP' && !this.keys['KeyP']) {
        this.paintJustPressed = true;
      }
      if (e.code === 'KeyR' && !this.keys['KeyR']) {
        this.resetJustPressed = true;
      }

      this.keys[e.code] = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
  }

  setupTouchControls() {
    const bindTouchBtn = (elementId, stateKey, isInstantAction = null) => {
      const btn = document.getElementById(elementId);
      if (!btn) return;

      const activate = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.touchState[stateKey] = true;
        btn.classList.add('active');
        if (isInstantAction === 'horn') this.hornJustPressed = true;
        if (isInstantAction === 'boost') this.boostJustPressed = true;
        if (isInstantAction === 'paint') this.paintJustPressed = true;
      };

      const deactivate = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.touchState[stateKey] = false;
        btn.classList.remove('active');
      };

      btn.addEventListener('pointerdown', activate, { passive: false });
      btn.addEventListener('pointerup', deactivate, { passive: false });
      btn.addEventListener('pointercancel', deactivate, { passive: false });
      btn.addEventListener('pointerleave', deactivate, { passive: false });
    };

    bindTouchBtn('btn-touch-gas', 'gas');
    bindTouchBtn('btn-touch-brake', 'brake');
    bindTouchBtn('btn-touch-left', 'left');
    bindTouchBtn('btn-touch-right', 'right');
    bindTouchBtn('btn-touch-horn', 'horn', 'horn');
    bindTouchBtn('btn-touch-boost', 'boost', 'boost');
    bindTouchBtn('btn-touch-paint', 'paint', 'paint');
  }

  pollGamepad() {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    if (!gamepads) return null;

    for (let gp of gamepads) {
      if (gp && gp.connected) {
        const steerAxis = gp.axes[0] || 0;
        const gasBtn = gp.buttons[7]?.value || (gp.buttons[0]?.pressed ? 1 : 0);
        const brakeBtn = gp.buttons[6]?.value || (gp.buttons[1]?.pressed ? 1 : 0);
        const hornBtn = gp.buttons[2]?.pressed || gp.buttons[4]?.pressed;
        const boostBtn = gp.buttons[3]?.pressed || gp.buttons[5]?.pressed;

        return {
          throttle: gasBtn - brakeBtn,
          steer: Math.abs(steerAxis) > 0.15 ? steerAxis : 0,
          horn: hornBtn,
          boost: boostBtn,
        };
      }
    }
    return null;
  }

  getState() {
    let throttle = 0;
    let steer = 0;

    if (this.keys['KeyW'] || this.keys['ArrowUp']) throttle += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) throttle -= 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) steer -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) steer += 1;

    if (this.touchState.gas) throttle += 1;
    if (this.touchState.brake) throttle -= 1;
    if (this.touchState.left) steer -= 1;
    if (this.touchState.right) steer += 1;

    let horn = this.keys['Space'] || this.touchState.horn;
    let boost = this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.keys['KeyB'] || this.touchState.boost;

    const gp = this.pollGamepad();
    if (gp) {
      if (Math.abs(gp.throttle) > 0.1) throttle = gp.throttle;
      if (Math.abs(gp.steer) > 0.1) steer = gp.steer;
      if (gp.horn) horn = true;
      if (gp.boost) boost = true;
    }

    const hornTrigger = this.hornJustPressed;
    this.hornJustPressed = false;

    const resetTrigger = this.resetJustPressed;
    this.resetJustPressed = false;

    const boostTrigger = this.boostJustPressed;
    this.boostJustPressed = false;

    const paintTrigger = this.paintJustPressed;
    this.paintJustPressed = false;

    return {
      throttle: Math.max(-1, Math.min(1, throttle)),
      steer: Math.max(-1, Math.min(1, steer)),
      horn,
      boost,
      hornTrigger,
      resetTrigger,
      boostTrigger,
      paintTrigger,
    };
  }
}
