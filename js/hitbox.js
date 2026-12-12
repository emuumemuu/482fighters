phina.globalize();

function aabbOverlap(a, b) {
  return a.left < b.right &&
    a.right > b.left &&
    a.top < b.bottom &&
    a.bottom > b.top;
}

phina.define('Hitbox', {
  superClass: 'RectangleShape',

  init: function(options) {
    options = options || {};
    this.superInit({
      width: options.width || 40,
      height: options.height || 80,
      fill: options.fill || 'rgba(80, 160, 255, 0.28)',
      stroke: options.stroke || 'rgba(180, 220, 255, 0.8)',
      strokeWidth: 1,
    });
    this.ox = options.ox || 0;
    this.oy = options.oy || 0;
    this.origin.set(0.5, 1);
  },

  followFighter: function(fighter) {
    var dir = fighter.facing;
    this.x = fighter.x + this.ox * dir;
    this.y = fighter.y + this.oy;
  },

  getRect: function() {
    return {
      left: this.x - this.width * this.originX,
      right: this.x + this.width * (1 - this.originX),
      top: this.y - this.height * this.originY,
      bottom: this.y + this.height * (1 - this.originY),
    };
  },
});

phina.define('HadouShot', {
  superClass: 'Sprite',

  init: function(owner, move) {
    this.superInit(owner.hadouImage || 'hadou');
    this.owner = owner;
    this.move = move;
    this.facing = owner.facing;
    this.vx = owner.facing * (move.projectileSpeed != null ? move.projectileSpeed : 7);
    this.life = move.projectileLife || 80;
    this.hasHit = false;
    this.persistent = !!move.persistent;
    this.rehitInterval = move.rehitInterval || 0;
    this.rehitTimer = 0;
    // 原点はキャラごとに指定（デフォルト 0.68, 0.5）
    var ox = (owner.hadouOrigin && owner.hadouOrigin[0] != null) ? owner.hadouOrigin[0] : 0.68;
    var oy = (owner.hadouOrigin && owner.hadouOrigin[1] != null) ? owner.hadouOrigin[1] : 0.5;
    this.origin.set(ox, oy);
    this.noFlip = !!move.noFlip;
    this.scaleX = this.noFlip ? 1 : (this.facing >= 0 ? 1 : -1);
    this.hitW = (move.hitW != null) ? move.hitW : 36;
    this.hitH = (move.hitH != null) ? move.hitH : 32;
    this.hitOffX = (move.hitOffX != null) ? move.hitOffX : 0;
    this.hitOffY = (move.hitOffY != null) ? move.hitOffY : 0;
    this.anim = FrameAnimation(owner.hadouSs || 'hadou_ss').attachTo(this);
    this.anim.gotoAndPlay('fly');
    this.debugBox = RectangleShape({
      width: this.hitW,
      height: this.hitH,
      fill: 'rgba(255, 80, 80, 0.25)',
      stroke: 'rgba(255, 120, 120, 0.9)',
      strokeWidth: 1,
    });
    this.debugBox.visible = false;
  },

  getRect: function() {
    var hw = this.hitW / 2;
    var hh = this.hitH / 2;
    var cx = this.x + this.facing * this.hitOffX;
    var cy = this.y + this.hitOffY;
    return {
      left: cx - hw,
      right: cx + hw,
      top: cy - hh,
      bottom: cy + hh,
    };
  },

  update: function() {
    this.x += this.vx;
    this.life -= 1;
    if (this.rehitTimer > 0) this.rehitTimer -= 1;
    var show = typeof SHOW_HITBOXES !== 'undefined' && SHOW_HITBOXES;
    if (this.debugBox) {
      if (show && !this.debugBox.parent && this.parent) this.debugBox.addChildTo(this.parent);
      this.debugBox.visible = show;
      if (show) {
        this.debugBox.width = this.hitW;
        this.debugBox.height = this.hitH;
        this.debugBox.setPosition(this.x + this.facing * this.hitOffX, this.y + this.hitOffY);
      }
    }
    var pulse = 1 + Math.sin(this.life * 0.35) * 0.06;
    this.scaleY = pulse;
    this.scaleX = (this.noFlip ? 1 : (this.facing >= 0 ? 1 : -1)) * pulse;
    if (this.life <= 0 || this.x < -40 || this.x > SCREEN_WIDTH + 40) this.remove();
  },
});
