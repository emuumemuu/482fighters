phina.globalize();

var FIGHTER_W = 56;
var FIGHTER_H = 112;
var MOVE_SPEED = 4.2;
var JUMP_VELOCITY = -14.5;
var GRAVITY = 0.55;
var MAX_HP = 100;

// combat tuning
var STUN_DECAY = 0.18;
var STUN_DAMAGE_MULT = 2.1; // 1.4 * 1.5
var BLOCK_STUN_MULT = 0.55;
var BLOCK_KB_MULT = 0.35;
var THROW_HOLD = 18;
var DIZZY_DURATION = 180;
var SCREEN_MARGIN = 36;
var INVULN_FLASH_ALPHA = 0.55;

var MOVES = {
  light: {
    anim: 'attack_light',
    damage: 8, startup: 5, active: 4, recovery: 10,
    knockback: 3.2, hitstun: 14,
    boxW: 50, boxH: 20, boxX: 48, boxY: -55,
  },
  heavy: {
    anim: 'attack_heavy',
    damage: 16, startup: 10, active: 5, recovery: 18,
    knockback: 6.5, hitstun: 22,
    boxW: 64, boxH: 20, boxX: 50, boxY: -55,
  },
  kick: {
    anim: 'attack_kick',
    damage: 9, startup: 6, active: 4, recovery: 12,
    knockback: 4.0, hitstun: 14,
    boxW: 35, boxH: 20, boxX: 45, boxY: -30,
  },
  kick_heavy: {
    anim: 'attack_kick_heavy',
    damage: 16, startup: 11, active: 5, recovery: 18,
    knockback: 6.8, hitstun: 22,
    boxW: 60, boxH: 32, boxX: 45, boxY: -40,
  },
  low_light: {
    anim: 'attack_low_light',
    damage: 7, startup: 5, active: 4, recovery: 11,
    knockback: 2.6, hitstun: 12,
    boxW: 56, boxH: 22, boxX: 25, boxY: -10,
    low: true,
  },
  low_heavy: {
    anim: 'attack_low_heavy',
    damage: 14, startup: 10, active: 5, recovery: 17,
    knockback: 5.8, hitstun: 19,
    boxW: 72, boxH: 24, boxX: 25, boxY: -10,
    low: true,
  },
  low_kick: {
    anim: 'attack_low_kick',
    damage: 8, startup: 6, active: 4, recovery: 12,
    knockback: 3.6, hitstun: 13,
    boxW: 66, boxH: 22, boxX: 30, boxY: 0,
    low: true,
  },
  low_kick_heavy: {
    anim: 'attack_low_kick_heavy',
    damage: 15, startup: 11, active: 5, recovery: 18,
    knockback: 6.6, hitstun: 20,
    boxW: 86, boxH: 22, boxX: 30, boxY: 0,
    low: true,
  },
  hadou: {
    anim: 'attack_hadou',
    damage: 20, startup: 14, active: 1, recovery: 22,
    knockback: 4.5, hitstun: 18,
    boxW: 40, boxH: 28, boxX: 50, boxY: -70,
    projectile: true,
    projectileDelay: 12,
    projectileSpeed: 7,
    projectileLife: 80,
    gaugeCost: 67,
  },
  shoryu: {
    anim: 'attack_shoryu',
    damage: 10, startup: 4, active: 14, recovery: 24,
    knockback: 3.0, hitstun: 22,
    boxW: 40, boxH: 70, boxX: 36, boxY: -40,
    launch: -12.5,
    forward: 3.5,
    invulnFrames: 8,
    multiHit: true,
    hitInterval: 10,
    gaugeCost: 0,
  },
  tatsu: {
    anim: 'attack_tatsu',
    damage: 5, startup: 7, active: 26, recovery: 8,
    knockback: 5.0, hitstun: 16,
    boxW: 50, boxH: 30, boxX: 48, boxY: -30,
    travel: 5.5,
    float: true,
    floatLift: -5,
    floatRise: 10,
    multiHit: true,
    hitInterval: 10,
    gaugeCost: 33,
  },
  throw_ippon: {
    anim: 'attack_throw',
    damage: 10, startup: 5, active: 4, recovery: 24,
    knockback: 8.5, hitstun: 28,
    boxW: 42, boxH: 86, boxX: 40, boxY: -8,
    throw: true,
    throwType: 'ippon',
    techWindow: 8,
  },
  throw_tomoe: {
    anim: 'attack_throw',
    damage: 10, startup: 5, active: 4, recovery: 24,
    knockback: 8.5, hitstun: 28,
    boxW: 42, boxH: 86, boxX: 40, boxY: -8,
    throw: true,
    throwType: 'tomoe',
    techWindow: 8,
  },
  shungoku: {
    anim: 'attack_throw',
    damage: 48, startup: 8, active: 16, recovery: 22,
    knockback: 11, hitstun: 36,
    boxW: 52, boxH: 92, boxX: 42, boxY: -6,
    throw: true,
    super: true,
    gaugeCost: 100,
    travel: 13,
    invulnFrames: 14,
  },
};

var COMMANDS = [
  { dir: 'down', move: 'shungoku', gauge: 100 },
  { dir: 'up', move: 'shoryu', gauge: 0 },
  { dir: 'forward', move: 'hadou', gauge: 67 },
  { dir: 'back', move: 'tatsu', gauge: 33 },
];

var CMD_BUFFER = 20;
var SPECIAL_DIR_WINDOW = 8;
var SHORYU_JUMP_WINDOW = 6;
var DASH_WINDOW = 14;
var DASH_FWD_SPEED = 11;
var DASH_BACK_SPEED = 9.5;
var DASH_FWD_TIME = 12;
var DASH_BACK_TIME = 16;

phina.define('Fighter', {
  superClass: 'Sprite',

  init: function (options) {
    options = options || {};
    this.imageName = options.image || 'fighter_p1';
    this.ssName = options.ss || 'fighter_ss';
    this.superInit(this.imageName);
    this.origin.set(0.5, 1);

    this.name = options.name || 'P1';
    this.charaName = options.charaName || this.name;
    this.keys = options.keys;
    this.padIndex = options.padIndex != null ? options.padIndex : 0;
    this.cpu = !!options.cpu;
    this.cpuBrain = this.cpu ? CpuController(this, options.cpuLevel) : null;
    this.opponent = null;
    this.shots = null;
    this.moves = options.moves || MOVES;
    this.moveSpeed = options.speed != null ? options.speed : MOVE_SPEED;
    this.jumpVelocity = options.jump != null ? options.jump : JUMP_VELOCITY;
    this.hp = options.hp != null ? options.hp : MAX_HP;
    this.maxHp = this.hp;
    this.gauge = options.gauge != null ? options.gauge : 0;
    this.maxGauge = 100;
    this.facing = options.facing || 1;
    this.vx = 0;
    this.vy = 0;
    this.onGround = true;
    this.jumpTime = 0;
    this.state = 'idle';
    this.stateTime = 0;
    this.invuln = 0;
    this.hitstun = 0;
    this.move = null;
    this.hasHit = false;
    this.alive = true;
    this.holdingDown = false;
    this.holdingBack = false;
    this.inputLeft = false;
    this.inputRight = false;
    this.crouching = false;
    this.blockstun = 0;
    this.stun = 0;
    this.maxStun = 100;
    this.dizzyTime = 0;
    this.dizzyDuration = DIZZY_DURATION;
    this.cmdBuf = [];
    this.gaugeDeny = 0;
    this.inputLog = [];
    this.queuedShot = null;
    this.shotLock = null;
    this.inputClock = 0;
    this.lastFwdTap = -999;
    this.lastBackTap = -999;
    this.prevFwd = false;
    this.prevBack = false;
    this.dashDir = 0;
    this.dashSpeed = 0;
    this.dashTime = 0;
    this.debugHitboxes = options.debugHitboxes !== false;
    this.baseColor = options.color || '#3aa0ff';
    this.hadouImage = options.hadou || 'hadou';
    this.hadouSs = options.hadouSs || 'hadou_ss';
    this.hadouOrigin = options.hadouOrigin || [0.68, 0.5];

    this.anim = FrameAnimation(this.ssName).attachTo(this);
    this.anim.gotoAndPlay('idle');
    this.currentAnimName = 'idle';

    // ピヨり星
    this.stars = [];
    for (var i = 0; i < 3; i++) {
      var star = phina.display.StarShape({
        radius: 6,
        fill: '#ffee55',
        stroke: '#ffaa00',
        strokeWidth: 1,
        sideIndent: 0.5
      }).addChildTo(this);
      star.visible = false;
      this.stars.push(star);
    }
    this.starAngle = 0;

    this.hurtbox = Hitbox({
      width: 44,
      height: 100,
      ox: 0,
      oy: 0,
      fill: 'rgba(80,160,255,0.22)',
    });

    this.attackBox = Hitbox({
      width: 40,
      height: 24,
      fill: 'rgba(255,70,70,0.35)',
      stroke: 'rgba(255,180,180,0.9)',
    });
    this.attackBox.visible = false;
    this.attackBox.active = false;

    this.applyFacing();
    if (this.cpuBrain) this.cpuBrain.reset();
  },

  applyFacing: function () {
    this.scaleX = this.facing >= 0 ? 1 : -1;
  },

  resetRound: function (x, facing) {
    this.x = x;
    this.y = GROUND_Y;
    this.facing = facing || 1;
    this.vx = 0;
    this.vy = 0;
    this.onGround = true;
    this.jumpTime = 0;
    this.state = 'idle';
    this.stateTime = 0;
    this.invuln = 0;
    this.hitstun = 0;
    this.move = null;
    this.hasHit = false;
    this.alive = true;
    this.hp = this.maxHp;
    this.holdingDown = false;
    this.holdingBack = false;
    this.inputLeft = false;
    this.inputRight = false;
    this.crouching = false;
    this.blockstun = 0;
    this.stun = 0;
    this.dizzyTime = 0;
    if (this.stars) {
      for (var i = 0; i < this.stars.length; i++) this.stars[i].visible = false;
    }
    this.cmdBuf = [];
    this.gaugeDeny = 0;
    this.inputLog = [];
    this.queuedShot = null;
    this.inputClock = 0;
    this.lastFwdTap = -999;
    this.lastBackTap = -999;
    this.prevFwd = false;
    this.prevBack = false;
    this.dashDir = 0;
    this.dashSpeed = 0;
    this.dashTime = 0;
    this.thrower = null;
    this.alpha = 1;
    this.attackBox.active = false;
    this.attackBox.visible = false;
    this.playAnim('idle');
    this.applyFacing();
    this.wakeUp();
    if (this.cpuBrain) this.cpuBrain.reset();
  },

  addGauge: function (amount) {
    if (!amount) return this.gauge;
    this.gauge = Math.max(0, Math.min(this.maxGauge, this.gauge + amount));
    return this.gauge;
  },

  canSpendGauge: function (amount) {
    return this.gauge >= (amount || 0);
  },

  spendGauge: function (amount) {
    amount = amount || 0;
    if (!this.canSpendGauge(amount)) return false;
    this.gauge = Math.max(0, this.gauge - amount);
    return true;
  },

  onadded: function () {
    this.hurtbox.addChildTo(this.parent);
    this.attackBox.addChildTo(this.parent);
  },

  startWin: function () {
    this.state = 'win';
    this.stateTime = 0;
    this.vx = 0;
    this.vy = 0;
    this.onGround = true;
    this.y = GROUND_Y;
    this.move = null;
    this.hasHit = false;
    this.attackBox.active = false;
    this.attackBox.visible = false;
    this.crouching = false;
    this.holdingDown = false;
    this.playAnim('win');
  },

  enterDizzy: function () {
    this.state = 'dizzy';
    this.stateTime = 0;
    this.dizzyTime = this.dizzyDuration;
    this.stun = 0;
    this.vx = 0;
    this.vy = 0;
    this.move = null;
    this.hasHit = false;
    this.attackBox.active = false;
    this.attackBox.visible = false;
    this.crouching = false;
    this.playAnim('hit');
    SoundFx.play('hit');
  },

  playAnim: function (name) {
    if (!name || !this.anim) return;
    if (this.currentAnimName === name && !this.anim.paused) return;
    this.currentAnimName = name;
    this.anim.gotoAndPlay(name);
  },

  setDebugVisible: function (visible) {
    this.debugHitboxes = visible;
    this.hurtbox.visible = visible && this.alive;
    if (!this.attackBox.active) this.attackBox.visible = false;
  },

  canAct: function () {
    if (this.shotLock && this.shotLock.parent) return false;
    return this.alive && (
      this.state === 'idle' ||
      this.state === 'walk' ||
      this.state === 'jump' ||
      this.state === 'crouch' ||
      this.state === 'guard' ||
      this.state === 'dash'
    );
  },

  _pressed: function (kb, names) {
    if (!names) return false;
    var list = Array.isArray(names) ? names : [names];
    for (var i = 0; i < list.length; i++) {
      if (kb.getKey(list[i])) return true;
    }
    return false;
  },

  _justPressed: function (kb, names) {
    if (!names) return false;
    var list = Array.isArray(names) ? names : [names];
    for (var i = 0; i < list.length; i++) {
      if (kb.getKeyDown(list[i])) return true;
    }
    return false;
  },

  _dirCode: function (left, right, down, upHeld) {
    var fwd = (this.facing > 0 && right) || (this.facing < 0 && left);
    var back = (this.facing > 0 && left) || (this.facing < 0 && right);
    var x = fwd ? 1 : back ? -1 : 0;
    var y = upHeld ? 1 : down ? -1 : 0;
    return 5 + x + y * 3;
  },

  _pushCommand: function (dir) {
    this.cmdBuf.push(dir);
    if (this.cmdBuf.length > CMD_BUFFER) this.cmdBuf.shift();
  },

  _matchMotion: function (motion) {
    var compact = [];
    for (var i = 0; i < this.cmdBuf.length; i++) {
      var d = this.cmdBuf[i];
      if (d === 5) continue;
      if (compact.length && compact[compact.length - 1] === d) continue;
      compact.push(d);
    }
    var n = 0;
    for (var j = 0; j < compact.length; j++) {
      if (compact[j] === motion[n]) n += 1;
      if (n >= motion.length) return true;
    }
    return false;
  },

  _recordInput: function (left, right, down, up, light, heavy, kick, kickHeavy, special) {
    var dir = '';
    if (up) dir += '↑';
    if (down) dir += '↓';
    if (left) dir += '←';
    if (right) dir += '→';
    if (!dir) dir = '・';
    var btns = '';
    if (light) btns += '弱P ';
    if (heavy) btns += '強P ';
    if (kick) btns += '弱K ';
    if (kickHeavy) btns += '強K ';
    if (special) btns += '必 ';
    var key = dir + '|' + btns;
    var last = this.inputLog[this.inputLog.length - 1];
    if (last && last.key === key) {
      if (dir === '・' && !btns && last.frames >= 99) return;
      last.frames += 1;
      last.text = dir + (btns ? ' ' + btns.trim() : '') + '  ' + last.frames;
      return;
    }
    this.inputLog.push({
      key: key,
      frames: 1,
      text: dir + (btns ? ' ' + btns.trim() : '') + '  1',
    });
    if (this.inputLog.length > 12) this.inputLog.shift();
  },

  trySpecial: function (upHeld, fwd, back, down) {
    var dir = this._specialDir(upHeld, fwd, back, down);
    var earlyShoryu = dir === 'up' && !this.onGround && this.jumpTime > 0 && this.jumpTime <= SHORYU_JUMP_WINDOW;
    if (!this.canAct()) return false;
    if ((this.state === 'jump' || !this.onGround) && !earlyShoryu) return false;
    if (!dir) return false;
    for (var i = 0; i < COMMANDS.length; i++) {
      var cmd = COMMANDS[i];
      if (cmd.dir !== dir) continue;
      var data = this.moves[cmd.move];
      if (!data) continue;
      var cost = data.gaugeCost != null ? data.gaugeCost : (cmd.gauge || 0);
      if (cost && !this.canSpendGauge(cost)) {
        this.gaugeDeny = 12;
        SoundFx.play('ui_move');
        return false;
      }
      this.cmdBuf = [];
      this.startMove(cmd.move, true);
      return true;
    }
    return false;
  },

  _specialDir: function (upHeld, fwd, back, down) {
    if (down) return 'down';
    if (upHeld) return 'up';
    if (fwd) return 'forward';
    if (back) return 'back';
    var start = Math.max(0, this.cmdBuf.length - SPECIAL_DIR_WINDOW);
    for (var i = this.cmdBuf.length - 1; i >= start; i--) {
      var off = this.cmdBuf[i] - 5;
      if (!off) continue;
      var y = 0;
      if (off >= 2) y = 1;
      else if (off <= -2) y = -1;
      var x = off - 3 * y;
      if (y < 0) return 'down';
      if (y > 0) return 'up';
      if (x > 0) return 'forward';
      if (x < 0) return 'back';
    }
    return null;
  },

  startMove: function (kind, fromCommand) {
    if (!fromCommand) {
      if (this.crouching && kind === 'light') kind = 'low_light';
      else if (this.crouching && kind === 'heavy') kind = 'low_heavy';
      else if (this.crouching && kind === 'kick') kind = 'low_kick';
      else if (this.crouching && kind === 'kick_heavy') kind = 'low_kick_heavy';
    }
    var data = this.moves[kind];
    if (!data || !this.canAct()) return;
    if (this.state === 'jump' && kind !== 'shoryu') return;
    if (data.gaugeCost && !this.spendGauge(data.gaugeCost)) return;
    this.state = 'attack';
    this.stateTime = 0;
    this.move = data;
    this.hasHit = false;
    this.rehitWait = 0;
    this.vx = 0;
    this.queuedShot = null;
    this.playAnim(data.anim || 'attack_heavy');
    SoundFx.swing(data);
  },

  startDash: function (dir) {
    if (!this.onGround || this.holdingDown) return;
    if (this.state === 'attack' || this.state === 'hit' || this.state === 'dead' || this.state === 'blockstun') return;
    this.state = 'dash';
    this.stateTime = 0;
    this.dashDir = dir;
    if (dir === this.facing) {
      this.dashSpeed = DASH_FWD_SPEED;
      this.dashTime = DASH_FWD_TIME;
    } else {
      this.dashSpeed = DASH_BACK_SPEED;
      this.dashTime = DASH_BACK_TIME;
      this.invuln = Math.max(this.invuln, 8);
    }
    this.vx = dir * this.dashSpeed;
    this.playAnim('walk');
    SoundFx.play('dash');
  },

  isGuarding: function () {
    if (!this.alive || !this.onGround) return false;
    if (this.state === 'attack' || this.state === 'hit' || this.state === 'dead' || this.state === 'throwing' || this.state === 'thrown' || this.state === 'super_cinematic' || this.state === 'super_victim' || this.state === 'dizzy') return false;
    return this.holdingBack || this.state === 'guard' || this.state === 'blockstun';
  },

  canBlock: function (move) {
    if (move && (move.throw || move.super)) return false;
    if (!this.isGuarding()) return false;
    if (move && move.low) return !!(this.crouching || this.holdingDown);
    return true;
  },

  block: function (move, dir) {
    var stun = Math.max(6, Math.floor((move.hitstun || 12) * BLOCK_STUN_MULT));
    this.state = 'blockstun';
    this.stateTime = 0;
    this.blockstun = stun;
    this.vx = dir * Math.max(1.2, (move.knockback || 3) * BLOCK_KB_MULT);
    this.vy = 0;
    this.move = null;
    this.hasHit = false;
    this.attackBox.active = false;
    this.attackBox.visible = false;
    this.playAnim(this.holdingDown || this.crouching ? 'guard_crouch' : 'guard');
  },

  takeHit: function (move, dir) {
    if (!this.alive || this.invuln > 0) return false;
    if (move && (move.throw || move.super) && !this.onGround) return false;
    if (move && move.super) {
      this.move = null;
      this.hasHit = false;
      this.attackBox.active = false;
      this.attackBox.visible = false;
      this.crouching = false;
      this.state = 'super_victim';
      this.stateTime = 0;
      this.vx = 0;
      this.vy = 0;
      this.onGround = true;
      this.y = GROUND_Y;
      this.playAnim('hit');
      return 'super';
    }
    var techWindow = (this.move && this.move.techWindow != null) ? this.move.techWindow : 8;
    if (move && move.throw && this.state === 'attack' && this.move && this.move.throw && this.stateTime <= techWindow) {
      this._throwBreak(dir);
      return 'tech';
    }
    if (this.canBlock(move)) {
      this.block(move, dir);
      return 'block';
    }
    this.hp = Math.max(0, this.hp - move.damage);
    this.move = null;
    this.hasHit = false;
    this.attackBox.active = false;
    this.attackBox.visible = false;
    this.crouching = false;
    // ピヨりゲージ加算
    var add = move.stun != null ? move.stun : Math.floor((move.damage || 8) * STUN_DAMAGE_MULT);
    this.stun = Math.min(this.maxStun, this.stun + add);
    if (this.stun >= this.maxStun && this.hp > 0) {
      this.enterDizzy();
      return 'dizzy';
    }
    if (this.hp <= 0) {
      this.alive = false;
      this.state = 'dead';
      this.vx = dir * (move.knockback || 4);
      this.vy = -8;
      this.onGround = false;
      this.playAnim('dead');
      return true;
    }
    if (move && move.throw) {
      if (this.state === 'dizzy' && this.stars) {
        for (var si = 0; si < this.stars.length; si++) this.stars[si].visible = false;
      }
      this.state = 'thrown';
      this.stateTime = 0;
      this.throwHold = THROW_HOLD;
      this.throwLaunch = move.knockback || 8;
      this.throwType = move.throwType || 'ippon';
      this.throwDir = this.throwType === 'tomoe' ? -dir : dir;
      this.vx = 0;
      this.vy = 0;
      this.onGround = true;
      this.y = GROUND_Y;
      this.hitstun = move.hitstun || 28;
      this.invuln = 8;
      this.playAnim('hit');
      this._pinThrown();
      return 'throw';
    }
    this.vx = dir * move.knockback;
    this.vy = -2.4;
    this.onGround = false;
    if (this.state === 'dizzy' && this.stars) {
      for (var si = 0; si < this.stars.length; si++) this.stars[si].visible = false;
    }
    this.state = 'hit';
    this.stateTime = 0;
    this.hitstun = move.hitstun;
    this.invuln = 8;
    this.playAnim('hit');
    return true;
  },

  startThrowing: function () {
    this.state = 'throwing';
    this.stateTime = 0;
    this.throwHold = THROW_HOLD;
    this.vx = 0;
    this.vy = 0;
    this.move = null;
    this.attackBox.active = false;
    this.playAnim('attack_throw');
  },

  _pinThrown: function () {
    if (!this.thrower) return;
    this.y = GROUND_Y;
    this.onGround = true;
    this.x = this.thrower.x - this.throwDir * 40;
    if (this.throwType === 'ippon') {
      this.facing = this.throwDir;
    } else {
      this.facing = -this.throwDir;
    }
    this.thrower.facing = -this.throwDir;
    this.thrower.vx = 0;
    this.thrower.vy = 0;
  },

  _throwBreak: function (dir) {
    this.vx = -dir * 5;
    this.vy = -3;
    this.onGround = false;
    this.crouching = false;
    this.state = 'hit';
    this.stateTime = 0;
    this.hitstun = 16;
    this.invuln = 10;
    this.move = null;
    this.hasHit = false;
    this.attackBox.active = false;
    this.attackBox.visible = false;
    this.playAnim('hit');
  },

  updateBoxes: function () {
    if (this.crouching || (this.state === 'attack' && this.move && this.move.low)) {
      this.hurtbox.height = 58;
    } else {
      this.hurtbox.height = 100;
    }
    this.hurtbox.followFighter(this);
    if (this.attackBox.active && this.move) {
      this.attackBox.width = this.move.boxW;
      this.attackBox.height = this.move.boxH;
      this.attackBox.ox = this.move.boxX;
      this.attackBox.oy = this.move.boxY;
      this.attackBox.followFighter(this);
      this.attackBox.visible = this.debugHitboxes;
    } else {
      this.attackBox.active = false;
      this.attackBox.visible = false;
    }
    this.hurtbox.visible = this.debugHitboxes && this.alive;
  },

  _syncAnim: function () {
    if (this.state === 'attack' || this.state === 'hit' || this.state === 'dead' || this.state === 'win' || this.state === 'throwing' || this.state === 'thrown' || this.state === 'super_cinematic' || this.state === 'super_victim') return;
    var name = 'idle';
    if (!this.onGround) name = this.vy < 0 ? 'jump' : 'fall';
    else if (this.state === 'guard' || this.state === 'blockstun') {
      name = (this.crouching || this.holdingDown) ? 'guard_crouch' : 'guard';
    }
    else if (this.state === 'dash') {
      name = (this.dashDir === this.facing) ? 'walk' : 'walk_back';
    }
    else if (this.state === 'crouch') name = 'crouch';
    else if (this.state === 'walk') {
      var goingBack = (this.facing > 0 && this.vx < 0) || (this.facing < 0 && this.vx > 0);
      name = goingBack ? 'walk_back' : 'walk';
    }
    this.playAnim(name);
  },

  _preUpdate: function () {
    if (typeof SHOW_HITBOXES !== 'undefined') this.debugHitboxes = !!SHOW_HITBOXES;
    if (this.shotLock && !this.shotLock.parent) this.shotLock = null;
    if (this.shotLock) this.vx = 0;
    if (this.invuln > 0) this.invuln -= 1;
    this.stateTime += 1;
    // スタンゲージ減衰（ピヨり中・ヒット中は減衰しない）
    if (this.state !== 'hit' && this.state !== 'blockstun' && this.state !== 'dizzy' && this.state !== 'thrown') {
      this.stun = Math.max(0, this.stun - STUN_DECAY);
    }
  },

  _gatherInput: function (app) {
    if (this.cpu && this.cpuBrain) {
      var cin = this.cpuBrain.think(this.opponent, this.shots) || {};
      var left = !!cin.left;
      var right = !!cin.right;
      var down = !!cin.down;
      var upHeld = !!cin.upHeld || !!cin.up;
      var up = !!cin.up;
      var fwdNow = (this.facing > 0 && right && !left) || (this.facing < 0 && left && !right);
      var backNow = (this.facing > 0 && left && !right) || (this.facing < 0 && right && !left);
      this._recordInput(left, right, down, upHeld, cin.light, cin.heavy, cin.kick, cin.kickHeavy, cin.special);
      return {
        left: left, right: right, down: down, up: up, upHeld: upHeld,
        fwdNow: fwdNow, backNow: backNow,
        light: !!cin.light, heavy: !!cin.heavy, kick: !!cin.kick, kickHeavy: !!cin.kickHeavy, special: !!cin.special,
        lightDown: !!cin.lightDown, heavyDown: !!cin.heavyDown, kickDown: !!cin.kickDown,
        kickHeavyDown: !!cin.kickHeavyDown, specialDown: !!cin.specialDown,
      };
    }
    var kb = app.keyboard;
    var left = this._pressed(kb, this.keys.left) || GamepadHub.held(this.padIndex, 'left');
    var right = this._pressed(kb, this.keys.right) || GamepadHub.held(this.padIndex, 'right');
    var down = this._pressed(kb, this.keys.down) || GamepadHub.held(this.padIndex, 'down');
    var upHeld = this._pressed(kb, this.keys.up) || GamepadHub.held(this.padIndex, 'up');
    var up = this._justPressed(kb, this.keys.up) || GamepadHub.down(this.padIndex, 'up');
    var fwdNow = (this.facing > 0 && right && !left) || (this.facing < 0 && left && !right);
    var backNow = (this.facing > 0 && left && !right) || (this.facing < 0 && right && !left);

    var light = this._pressed(kb, this.keys.light) || GamepadHub.held(this.padIndex, 'light');
    var heavy = this._pressed(kb, this.keys.heavy) || GamepadHub.held(this.padIndex, 'heavy');
    var kick = this._pressed(kb, this.keys.kick) || GamepadHub.held(this.padIndex, 'kick');
    var kickHeavy = this._pressed(kb, this.keys.kickHeavy) || GamepadHub.held(this.padIndex, 'kickHeavy');
    var special = this._pressed(kb, this.keys.special) || GamepadHub.held(this.padIndex, 'special');
    var lightDown = this._justPressed(kb, this.keys.light) || GamepadHub.down(this.padIndex, 'light');
    var heavyDown = this._justPressed(kb, this.keys.heavy) || GamepadHub.down(this.padIndex, 'heavy');
    var kickDown = this._justPressed(kb, this.keys.kick) || GamepadHub.down(this.padIndex, 'kick');
    var kickHeavyDown = this._justPressed(kb, this.keys.kickHeavy) || GamepadHub.down(this.padIndex, 'kickHeavy');
    var specialDown = this._justPressed(kb, this.keys.special) || GamepadHub.down(this.padIndex, 'special');

    this._recordInput(left, right, down, upHeld, light, heavy, kick, kickHeavy, special);

    return {
      left: left, right: right, down: down, up: up, upHeld: upHeld,
      fwdNow: fwdNow, backNow: backNow,
      light: light, heavy: heavy, kick: kick, kickHeavy: kickHeavy, special: special,
      lightDown: lightDown, heavyDown: heavyDown, kickDown: kickDown, kickHeavyDown: kickHeavyDown, specialDown: specialDown,
    };
  },

  _updateCommandAndDash: function (inp) {
    this._pushCommand(this._dirCode(inp.left, inp.right, inp.down, inp.upHeld));
    this.inputLeft = inp.left;
    this.inputRight = inp.right;
    this.holdingDown = !!(inp.down && this.onGround);
    this.holdingBack = !!(this.onGround && ((this.facing > 0 && inp.left && !inp.right) || (this.facing < 0 && inp.right && !inp.left)));
    this.inputClock += 1;
    if (this.onGround && !this.holdingDown && this.alive && this.state !== 'hit' && this.state !== 'dead' && this.state !== 'win' && this.state !== 'blockstun' && this.state !== 'attack' && this.state !== 'dizzy') {
      if (inp.fwdNow && !this.prevFwd) {
        if (this.inputClock - this.lastFwdTap <= DASH_WINDOW) this.startDash(this.facing);
        this.lastFwdTap = this.inputClock;
      }
      if (inp.backNow && !this.prevBack) {
        if (this.inputClock - this.lastBackTap <= DASH_WINDOW) this.startDash(-this.facing);
        this.lastBackTap = this.inputClock;
      }
    }
    this.prevFwd = inp.fwdNow;
    this.prevBack = inp.backNow;
  },

  _tryActions: function (inp) {
    var throwIpponInput = inp.fwdNow && ((inp.lightDown && inp.heavy) || (inp.heavyDown && inp.light));
    var throwTomoeInput = inp.backNow && ((inp.lightDown && inp.heavy) || (inp.heavyDown && inp.light));

    if (this.alive && this.state !== 'hit' && this.state !== 'dead' && this.state !== 'win' && this.state !== 'blockstun' && this.state !== 'super_cinematic' && this.state !== 'super_victim' && this.state !== 'dizzy') {
      if (throwIpponInput) {
        this.startMove('throw_ippon');
      } else if (throwTomoeInput) {
        this.startMove('throw_tomoe');
      } else if (inp.specialDown) {
        this.trySpecial(inp.upHeld, inp.fwdNow, inp.backNow, inp.down);
      } else if (inp.lightDown) {
        this.startMove('light');
      } else if (inp.heavyDown) {
        this.startMove('heavy');
      } else if (inp.kickDown) {
        this.startMove('kick');
      } else if (inp.kickHeavyDown) {
        this.startMove('kick_heavy');
      }
    }
  },

  _updateAttack: function () {
    if (!(this.state === 'attack' && this.move)) return false;
    var t = this.stateTime;
    var start = this.move.startup;
    var activeEnd = start + this.move.active;
    var total = activeEnd + this.move.recovery;
    if (this.move.multiHit && this.hasHit) {
      this.rehitWait = (this.rehitWait || 0) + 1;
      if (this.rehitWait >= (this.move.hitInterval || 8)) {
        this.hasHit = false;
        this.rehitWait = 0;
      }
    }
    this.attackBox.active = !this.move.projectile && (t >= start && t < activeEnd && !this.hasHit);
    if (this.move.invulnFrames && t < this.move.invulnFrames) this.invuln = 2;
    if (this.move.launch && t === this.move.startup) {
      this.vy = this.move.launch;
      this.onGround = false;
      this.x += this.facing * (this.move.forward || 0);
    }
    if (this.move.float && t === 0) {
      this.vy = this.move.floatLift != null ? this.move.floatLift : -4;
      this.onGround = false;
    }
    if (this.move.float && this.move.floatRise != null && t >= this.move.floatRise) {
      this.vy = 0;
    }
    if (this.move.travel) this.vx = this.facing * this.move.travel;
    if (this.move.projectile && t === this.move.projectileDelay) this.queuedShot = this.move;
    if (t >= total) {
      if (this.shotLock && this.shotLock.parent) {
        this.vx = 0;
      } else {
        this.move = null;
        this.attackBox.active = false;
        if (!this.onGround) this.state = 'jump';
        else this.state = (this.holdingDown && this.onGround) ? 'crouch' : 'idle';
        this.crouching = this.state === 'crouch';
      }
    }
    return true;
  },

  _updateStateMachine: function (inp) {
    if (this._updateAttack()) return;

    if (this.state === 'hit') {
      if (this.stateTime >= this.hitstun) {
        this.state = this.onGround ? 'idle' : 'jump';
      }
    } else if (this.state === 'dizzy') {
      this.vx = 0;
      this.vy = 0;
      this.dizzyTime -= 1;
      // レバガチャで回復加速（ボタン押しで追加減少）
      var mash = (inp.lightDown || inp.heavyDown || inp.kickDown || inp.kickHeavyDown || inp.specialDown);
      if (mash) this.dizzyTime -= 4;
      this.starAngle += 0.18;
      for (var si = 0; si < this.stars.length; si++) {
        var s = this.stars[si];
        s.visible = true;
        var ang = this.starAngle + si * 2.1;
        s.x = Math.cos(ang) * 28;
        s.y = -110 + Math.sin(ang) * 10;
      }
      if (this.dizzyTime <= 0) {
        this.state = this.onGround ? 'idle' : 'jump';
        this.stun = 0;
        for (var si2 = 0; si2 < this.stars.length; si2++) this.stars[si2].visible = false;
      }
    } else if (this.state === 'blockstun') {
      this.vx *= 0.8;
      if (this.stateTime >= this.blockstun) {
        if (this.holdingDown && this.onGround) {
          this.state = 'crouch';
          this.crouching = true;
        } else {
          this.state = 'idle';
          this.crouching = false;
        }
      }
    } else if (this.state === 'throwing') {
      this.vx = 0;
      this.vy = 0;
      if (this.stateTime >= this.throwHold) this.state = 'idle';
    } else if (this.state === 'thrown') {
      this.vx = 0;
      this.vy = 0;
      this._pinThrown();
      if (this.stateTime >= this.throwHold) {
        this.state = 'hit';
        this.stateTime = 0;
        this.vx = this.throwDir * this.throwLaunch;
        this.vy = -6.5;
        this.onGround = false;
        this.thrower = null;
      }
    } else if (this.state === 'super_cinematic' || this.state === 'super_victim') {
      this.vx = 0;
      this.vy = 0;
    } else if (this.state === 'dash') {
      this.vx = this.dashDir * this.dashSpeed;
      if (this.stateTime >= this.dashTime) {
        this.state = 'idle';
        this.vx = 0;
      }
    } else if (this.state === 'win') {
      this.vx = 0;
      this.vy = 0;
      this.y = GROUND_Y;
      this.onGround = true;
    } else if (this.state !== 'dead') {
      this.vx = 0;
      if (this.canAct()) {
        if (this.holdingDown) {
          this.crouching = true;
          this.state = this.holdingBack ? 'guard' : 'crouch';
        } else {
          this.crouching = false;
          if (inp.left && !inp.right) this.vx = -this.moveSpeed;
          if (inp.right && !inp.left) this.vx = this.moveSpeed;
          if (inp.up && this.onGround) {
            this.vy = this.jumpVelocity;
            this.onGround = false;
            this.state = 'jump';
            SoundFx.play('jump');
          } else if (this.onGround) {
            this.state = this.vx !== 0 ? 'walk' : 'idle';
          }
        }
      }
    }
  },

  _applyPhysics: function () {
    var floating = this.state === 'attack' && this.move && this.move.float;
    if (!floating) this.vy += GRAVITY;
    if (this.state === 'dead') {
      this.vx *= 0.86;
      if (Math.abs(this.vx) < 0.4) this.vx = 0;
    }
    this.x += this.vx;
    this.y += this.vy;

    if (this.y >= GROUND_Y) {
      var landed = !this.onGround && this.vy > 2;
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
      this.jumpTime = 0;
      if (this.state === 'jump') this.state = 'idle';
      if (landed && this.alive && this.state !== 'dead') SoundFx.play('land');
    } else {
      this.onGround = false;
      this.jumpTime += 1;
      this.crouching = false;
    }

    var margin = SCREEN_MARGIN;
    this.x = Math.clamp(this.x, margin, SCREEN_WIDTH - margin);

    this.scaleX = this.facing >= 0 ? 1 : -1;

    this.alpha = (this.invuln > 0 && this.alive && this.stateTime % 4 < 2) ? INVULN_FLASH_ALPHA : 1;
    this._syncAnim();
    this.updateBoxes();
  },

  update: function (app) {
    this._preUpdate();
    var inp = this._gatherInput(app);
    this._updateCommandAndDash(inp);
    this._tryActions(inp);
    this._updateStateMachine(inp);
    this._applyPhysics();
  },
});
