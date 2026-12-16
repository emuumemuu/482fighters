phina.globalize();

var CPU_LEVELS = [
  { react: 14, mistake: 0.35, special: 0.15, super: 0 },
  { react: 11, mistake: 0.24, special: 0.30, super: 0.2 },
  { react: 7, mistake: 0.14, special: 0.45, super: 1 },
  { react: 6, mistake: 0.08, special: 0.55, super: 1 },
  { react: 5, mistake: 0.04, special: 0.65, super: 1 },
  { react: 4, mistake: 0.02, special: 0.75, super: 1 },
];

function cpuLevelFor(index) {
  var off = GAME_OPTIONS.cpuDifficulty === '初級' ? -1 : (GAME_OPTIONS.cpuDifficulty === '上級' ? 1 : 0);
  var level = (index || 0) + off;
  if (level < 0) level = 0;
  if (level > CPU_LEVELS.length - 1) level = CPU_LEVELS.length - 1;
  return level;
}

phina.define('CpuController', {
  init: function (fighter, level) {
    this.fighter = fighter;
    this.level = Math.max(0, Math.min(CPU_LEVELS.length - 1, level || 0));
    var spec = CPU_LEVELS[this.level];
    this.react = spec.react;
    this.mistake = spec.mistake;
    this.specialRate = spec.special;
    this.superRate = spec.super;
    this.plan = null;
    this.step = 0;
    this.left = 0;
    this.wait = 0;
    this.pending = null;
  },

  reset: function () {
    this.plan = null;
    this.step = 0;
    this.left = 0;
    this.wait = 0;
    this.pending = null;
  },

  think: function (opponent, shots) {
    var f = this.fighter;
    if (!f.alive || !opponent) {
      return this._emptyInput();
    }
    var threat = this._threat(opponent);
    if (this.plan && this.plan.cancelable && (threat || this._shotNear(shots))) {
      this.plan = null;
    }
    if (this.wait > 0) {
      this.wait -= 1;
      return this._emptyInput();
    }
    if (!this.plan && this.pending) {
      this.plan = this.pending;
      this.pending = null;
      this.step = 0;
      this.left = 0;
    }
    if (!this.plan) this._decide(opponent, shots);
    return this._emit();
  },

  _threat: function (opponent) {
    return opponent.state === 'attack' && opponent.move && !opponent.move.projectile &&
      opponent.stateTime < opponent.move.startup + 1;
  },

  _shotNear: function (shots) {
    var f = this.fighter;
    if (!shots) return false;
    for (var i = 0; i < shots.length; i++) {
      var s = shots[i];
      if (!s || s.hasHit || s.owner === f) continue;
      var dx = s.x - f.x;
      if (Math.abs(dx) < 240 && ((s.facing > 0 && dx < 20) || (s.facing < 0 && dx > -20))) return true;
    }
    return false;
  },

  _decide: function (opponent, shots) {
    var f = this.fighter;
    var dist = Math.abs(opponent.x - f.x);
    var attack = opponent.state === 'attack' && opponent.move;
    var startup = attack && opponent.stateTime < opponent.move.startup;
    var active = attack && opponent.stateTime >= opponent.move.startup &&
      opponent.stateTime < opponent.move.startup + opponent.move.active;
    var recovering = attack && opponent.stateTime >= opponent.move.startup + opponent.move.active;
    var air = !opponent.onGround;
    var mistake = Math.random() < this.mistake;

    if (this._shotNear(shots) && !mistake) {
      this._queue(dist < 160 ? this._block(false, 10) : this._jump(), this.react);
      return;
    }
    if ((startup || active) && !opponent.move.projectile && !mistake) {
      this._queue(this._block(!!opponent.move.low, Math.max(6, opponent.move.startup + opponent.move.active - opponent.stateTime + 4)), this.react);
      return;
    }
    if (air && dist < 170 && opponent.vy > -2) {
      if (this._canSpecial('down') && dist < 110 && Math.random() < this.superRate) this._set(this._super());
      else if (!mistake && Math.random() < this.specialRate && this._canSpecial('up')) this._set(this._special('up'));
      else this._set(this._block(false, 12));
      return;
    }
    if (recovering && dist < 110) {
      this._set(dist < 62 ? this._throw() : this._poke());
      return;
    }
    if (this._canSpecial('down') && dist < 100 && opponent.state !== 'hit' && Math.random() < this.superRate) {
      this._set(this._super());
      return;
    }
    if (dist > 230) {
      this._set(Math.random() < this.specialRate && this._canSpecial('forward') ? this._special('forward') : this._walk(16));
      return;
    }
    if (dist > 96) {
      if (dist < 210 && Math.random() < this.specialRate * 0.55 && this._canSpecial('back')) {
        this._set(this._special('back'));
      } else if (Math.random() < 0.35) {
        this._set(Math.random() < 0.55 ? this._kick() : this._kickHeavy());
      } else {
        this._set(this._walk(8));
      }
      return;
    }
    var roll = Math.random();
    if (roll < 0.28) this._set(this._throw());
    else if (roll < 0.55) this._set(this._low());
    else this._set(this._poke());
  },

  _queue: function (plan, delay) {
    this.pending = plan;
    this.wait = delay;
  },

  _set: function (plan) {
    this.plan = plan;
    this.step = 0;
    this.left = 0;
  },

  _walk: function (frames) {
    return { cancelable: true, steps: [{ frames: frames, fwd: true }] };
  },

  _block: function (low, frames) {
    return { cancelable: true, steps: [{ frames: frames, back: true, down: !!low }] };
  },

  _jump: function () {
    return { cancelable: false, steps: [{ frames: 1, up: true }, { frames: 8 }] };
  },

  _poke: function () {
    return { cancelable: false, steps: [{ frames: 1, light: true }, { frames: 8 }] };
  },

  _kick: function () {
    return { cancelable: false, steps: [{ frames: 4, fwd: true }, { frames: 1, kick: true }, { frames: 8 }] };
  },

  _kickHeavy: function () {
    return { cancelable: false, steps: [{ frames: 5, fwd: true }, { frames: 1, kickHeavy: true }, { frames: 10 }] };
  },

  _low: function () {
    return { cancelable: false, steps: [{ frames: 3, down: true }, { frames: 1, down: true, light: true }, { frames: 6, down: true }] };
  },

  _throw: function () {
    return { cancelable: false, steps: [{ frames: 2, fwd: true, heavyHeld: true }, { frames: 1, fwd: true, light: true, heavyHeld: true }, { frames: 6 }] };
  },


  _canSpecial: function (dir) {
    var g = this.fighter.gauge;
    if (dir === 'up') return true;
    if (dir === 'forward') return g >= 67;
    if (dir === 'back') return g >= 33;
    if (dir === 'down') return g >= 100;
    return false;
  },
  _special: function (dir) {
    var step = { frames: 1, special: true };
    if (dir === 'forward') step.fwd = true;
    else if (dir === 'back') step.back = true;
    else if (dir === 'up') step.up = true;
    else if (dir === 'down') step.down = true;
    return { cancelable: false, steps: [step, { frames: 12 }] };
  },

  _super: function () {
    return this._special('down');
  },

  _emit: function () {
    var f = this.fighter;
    if (!this.plan) return this._emptyInput();
    var steps = this.plan.steps;
    if (this.step >= steps.length) {
      this.plan = null;
      return this._emptyInput();
    }
    var step = steps[this.step];
    if (this.left <= 0) this.left = step.frames;
    var face = f.facing >= 0 ? 1 : -1;
    var inp = {
      left: !!(step.fwd && face < 0) || !!(step.back && face > 0),
      right: !!(step.fwd && face > 0) || !!(step.back && face < 0),
      down: !!step.down,
      up: !!step.up,
      upHeld: !!step.up,
      light: !!step.light,
      heavy: !!step.heavy,
      kick: !!step.kick,
      kickHeavy: !!step.kickHeavy,
      special: !!step.special,
      lightDown: !!step.light,
      heavyDown: !!step.heavy,
      kickDown: !!step.kick,
      kickHeavyDown: !!step.kickHeavy,
      specialDown: !!step.special,
    };
    this.left -= 1;
    if (this.left <= 0) this.step += 1;
    return inp;
  },

  _emptyInput: function () {
    return {
      left: false, right: false, down: false, up: false, upHeld: false,
      light: false, heavy: false, kick: false, kickHeavy: false, special: false,
      lightDown: false, heavyDown: false, kickDown: false, kickHeavyDown: false, specialDown: false,
    };
  },
});
