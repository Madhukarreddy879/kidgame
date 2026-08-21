/**
 * Unified Input Manager - Bulletproof Multi-Touch, Keyboard & Gamepad Support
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

    // Track active touches mapped by touch identifier
    this.activeTouches = new Map();

    this.detectTouchDevice();
    this.setupKeyboard();
    this.setupTouchControls();
  }

  detectTouchDevice() {
    const isTouch = ('ontouchstart' in window) || 
                    (navigator.maxTouchPoints > 0) || 
                    (navigator.msMaxTouchPoints > 0) ||
                    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
                    (window.innerWidth <= 1100);

    if (isTouch) {
      document.body.classList.add('has-touch');
    }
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
    const touchContainer = document.getElementById('touch-controls');
    if (!touchContainer) return;

    // Button mapping table
    const btnMap = {
      'btn-touch-gas': 'gas',
      'btn-touch-brake': 'brake',
      'btn-touch-left': 'left',
      'btn-touch-right': 'right',
      'btn-touch-horn': 'horn',
      'btn-touch-boost': 'boost',
      'btn-touch-paint': 'paint',
    };

    const buttons = {};
    for (const [id, stateKey] of Object.entries(btnMap)) {
      const el = document.getElementById(id);
      if (el) {
        buttons[id] = { el, stateKey };
      }
    }

    // Recompute all touch states based on currently active touch points
    const updateTouches = (e) => {
      // Clear previous touch states
      const newTouchState = {
        gas: false,
        brake: false,
        left: false,
        right: false,
        horn: false,
        boost: false,
        paint: false,
      };

      // Reset button visual active classes
      for (const { el } of Object.values(buttons)) {
        el.classList.remove('active');
      }

      // Check all active touch points across the screen
      const touches = e.touches ? Array.from(e.touches) : [];

      for (const touch of touches) {
        const target = document.elementFromPoint(touch.clientX, touch.clientY);
        if (!target) continue;

        const btnElement = target.closest('.touch-btn');
        if (btnElement && btnElement.id && buttons[btnElement.id]) {
          const { stateKey, el } = buttons[btnElement.id];
          newTouchState[stateKey] = true;
          el.classList.add('active');
        }
      }

      // Check single-frame instant action triggers
      if (newTouchState.horn && !this.touchState.horn) {
        this.hornJustPressed = true;
      }
      if (newTouchState.boost && !this.touchState.boost) {
        this.boostJustPressed = true;
      }
      if (newTouchState.paint && !this.touchState.paint) {
        this.paintJustPressed = true;
      }

      this.touchState = newTouchState;
    };

    // Listen on container with passive: false to prevent scrolling/zooming
    const onTouchStart = (e) => {
      e.preventDefault();
      document.body.classList.add('has-touch');
      updateTouches(e);
    };

    const onTouchMove = (e) => {
      e.preventDefault();
      updateTouches(e);
    };

    const onTouchEnd = (e) => {
      e.preventDefault();
      updateTouches(e);
    };

    touchContainer.addEventListener('touchstart', onTouchStart, { passive: false });
    touchContainer.addEventListener('touchmove', onTouchMove, { passive: false });
    touchContainer.addEventListener('touchend', onTouchEnd, { passive: false });
    touchContainer.addEventListener('touchcancel', onTouchEnd, { passive: false });

    // Also attach pointer event fallbacks for each button for pointer-enabled devices/emulators
    for (const [id, { el, stateKey }] of Object.entries(buttons)) {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        document.body.classList.add('has-touch');
        this.touchState[stateKey] = true;
        el.classList.add('active');

        if (stateKey === 'horn') this.hornJustPressed = true;
        if (stateKey === 'boost') this.boostJustPressed = true;
        if (stateKey === 'paint') this.paintJustPressed = true;

        if (el.setPointerCapture) {
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
        }
      }, { passive: false });

      el.addEventListener('pointerup', (e) => {
        e.preventDefault();
        this.touchState[stateKey] = false;
        el.classList.remove('active');
        if (el.releasePointerCapture) {
          try { el.releasePointerCapture(e.pointerId); } catch (_) {}
        }
      }, { passive: false });

      el.addEventListener('pointercancel', (e) => {
        this.touchState[stateKey] = false;
        el.classList.remove('active');
      }, { passive: false });
    }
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

    // Keyboard
    if (this.keys['KeyW'] || this.keys['ArrowUp']) throttle += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) throttle -= 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) steer -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) steer += 1;

    // Touch
    if (this.touchState.gas) throttle += 1;
    if (this.touchState.brake) throttle -= 1;
    if (this.touchState.left) steer -= 1;
    if (this.touchState.right) steer += 1;

    let horn = this.keys['Space'] || this.touchState.horn;
    let boost = this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.keys['KeyB'] || this.touchState.boost;

    // Gamepad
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
