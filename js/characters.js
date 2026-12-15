phina.globalize();

/*
 * キャラ追加手順
 * 1. assets/image/ にスプライトシートを置く（今は 128x128 / 8列 x 6行）
 *    2P用は char_<id>_2p.png も置く
 * 2. 下の CHARACTER_ROSTER に1件追加する
 * 3. シートの切り方が違う場合だけ spritesheet JSON を増やし、ss / ssPath を指定
 */
var CHARACTER_ROSTER = [
  {
    id: 'murata',
    name: 'MURATA',
    title: 'ヒーロー',
    image: 'char_murata',
    imagePath: 'assets/image/char_murata.png',
    image2p: 'char_murata_2p',
    imagePath2p: 'assets/image/char_murata_2p.png',
    ss: 'fighter_ss',
    color: '#3dcc66',
    hadou: 'hadou_murata',
    hadouPath: 'assets/image/hadou_murata.png',
    hadouSs: 'hadou_murata_ss',
    hadouOrigin: [0.68, 0.5],
    stage: 'night',
    stats: { speed: 4.2, jump: -14.5, hp: 100 },
    moves: {
      hadou: {
        anim: 'attack_hadou',
        damage: 20, startup: 14, active: 1, recovery: 22,
        knockback: 4.5, hitstun: 18,
        boxW: 40, boxH: 28, boxX: 50, boxY: -70,
        projectile: true,
        projectileDelay: 12,
        projectileSpeed: 7,
        projectileLife: 140,
        gaugeCost: 67,
        voice: 'hadou_murata',
      },
    },
  },
  {
    id: 'asumi',
    name: 'ASUMI',
    title: '服飾人',
    image: 'char_asumi',
    imagePath: 'assets/image/char_asumi.png',
    image2p: 'char_asumi_2p',
    imagePath2p: 'assets/image/char_asumi_2p.png',
    ss: 'fighter_ss',
    color: '#9b59d0',
    hadou: 'hadou_asumi',
    hadouPath: 'assets/image/hadou_asumi.png',
    hadouSs: 'hadou_asumi_ss',
    hadouOrigin: [0.5, 0.5],
    stage: 'noon',
    stats: { speed: 4.0, jump: -14.2, hp: 96 },
    moves: {
      hadou: {
        damage: 7,
        projectileSpeed: 0,
        projectileLife: 180,
        gaugeCost: 33,
        voice: 'hadou_asumi',
        persistent: true,
        rehitInterval: 10,
        ownerLock: true,
        noFlip: true,
        spawnX: 80,
        spawnY: -60,
        hitW: 70,  // 幅（デフォルト 36）
        hitH: 70,  // 高さ（デフォルト 32）
        hitOffX: 0,  // 進行方向へのずれ（正で前）
        hitOffY: 10,  // 上下（正で下）
      },
      kick: { boxW: 84, boxX: 72, damage: 11 },
      kick_heavy: { boxW: 92, boxX: 78, damage: 17 },
      low_kick: { boxW: 88, boxX: 72, damage: 10 },
      low_kick_heavy: { boxW: 98, boxX: 80, damage: 16 },
    },
  },
  {
    id: 'bunbun',
    name: 'BUNBUN',
    title: '二刀流',
    image: 'char_bunbun',
    imagePath: 'assets/image/char_bunbun.png',
    image2p: 'char_bunbun_2p',
    imagePath2p: 'assets/image/char_bunbun_2p.png',
    ss: 'fighter_ss',
    color: '#ff8a3a',
    hadou: 'hadou_bunbun',
    hadouPath: 'assets/image/hadou_bunbun.png',
    hadouSs: 'hadou_bunbun_ss',
    hadouOrigin: [0.5, 0.5],
    stage: 'sunset',
    stats: { speed: 4.4, jump: -17.0, hp: 92 },
    moves: {
      hadou: {
        damage: 7,
        projectileSpeed: 0,
        projectileLife: 60,
        gaugeCost: 33,
        voice: 'hadou_bunbun',
        persistent: true,
        rehitInterval: 10,
        ownerLock: true,
        noFlip: true,
        spawnX: 80,
        spawnY: -50,
        hitW: 90,  // 幅（デフォルト 36）
        hitH: 90,  // 高さ（デフォルト 32）
        hitOffX: 0,  // 進行方向へのずれ（正で前）
        hitOffY: 0,  // 上下（正で下）
      },
    },
  },
  {
    id: 'midare',
    name: 'MIDARE',
    title: 'からあげ',
    image: 'char_midare',
    imagePath: 'assets/image/char_midare.png',
    image2p: 'char_midare_2p',
    imagePath2p: 'assets/image/char_midare_2p.png',
    ss: 'fighter_ss',
    color: '#e45ab8',
    hadou: 'hadou_midare',
    hadouPath: 'assets/image/hadou_midare.png',
    hadouSs: 'hadou_midare_ss',
    hadouOrigin: [0.68, 0.5],
    stage: 'rain',
    stats: { speed: 5.2, jump: -15.2, hp: 88 },
    moves: {
      hadou: {
        damage: 7,
        projectileSpeed: 12,
        projectileLife: 80,
        gaugeCost: 33,
        voice: 'hadou_midare',
      },
      light: { damage: 7, startup: 4, recovery: 8 },
      kick: { damage: 8, startup: 5 },
      kick_heavy: { damage: 15, startup: 9 },
    },
  },
  {
    id: 'yasui',
    name: 'YASUI',
    title: '社長',
    image: 'char_yasui',
    imagePath: 'assets/image/char_yasui.png',
    image2p: 'char_yasui_2p',
    imagePath2p: 'assets/image/char_yasui_2p.png',
    ss: 'fighter_ss',
    color: '#3aa0ff',
    hadou: 'hadou_yasui',
    hadouPath: 'assets/image/hadou_yasui.png',
    hadouSs: 'hadou_yasui_ss',
    hadouOrigin: [0.68, 0.5],
    stage: 'dojo',
    sealed: false,
    stats: { speed: 3.2, jump: -13.0, hp: 125 },
    moves: {
      hadou: {
        projectileSpeed: 7,
        projectileLife: 140,
        voice: 'hadou_yasui',
      },
      heavy: { damage: 18, startup: 12, knockback: 8.0 },
      low_kick: { damage: 10, knockback: 4.2 },
      low_kick_heavy: { damage: 17, knockback: 7.4 },
    },
  },

];

// 各キャラの必殺技を現在の定義からコピー（後で個別に変更可能）
// ボイス名は hadou_<id> 等。実ファイルは共通のものを指す
(function () {
  var kinds = ['hadou', 'shoryu', 'tatsu', 'shungoku'];
  CHARACTER_ROSTER.forEach(function (chara) {
    chara.moves = chara.moves || {};
    kinds.forEach(function (kind) {
      var base = Object.assign({}, MOVES[kind], chara.moves[kind] || {});
      if (!base.voice) base.voice = kind + '_' + chara.id;
      chara.moves[kind] = base;
    });
  });
})();

function getCharacter(id) {
  for (var i = 0; i < CHARACTER_ROSTER.length; i++) {
    if (CHARACTER_ROSTER[i].id === id) return CHARACTER_ROSTER[i];
  }
  return CHARACTER_ROSTER[0];
}

function mergeMoves(override) {
  var out = {};
  var keys = Object.keys(MOVES);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    out[k] = Object.assign({}, MOVES[k], (override && override[k]) || {});
  }
  return out;
}

function collectCharacterAssets(base) {
  var assets = base || { image: {}, spritesheet: {}, sound: {} };
  assets.image = assets.image || {};
  assets.spritesheet = assets.spritesheet || {};
  assets.sound = assets.sound || {};
  CHARACTER_ROSTER.forEach(function (chara) {
    assets.image[chara.image] = chara.imagePath || ('assets/image/' + chara.image + '.png');
    var img2p = chara.image2p || (chara.image + '_2p');
    var path2p = chara.imagePath2p || (chara.imagePath || ('assets/image/' + chara.image + '.png')).replace('.png', '_2p.png');
    assets.image[img2p] = path2p;
    chara.image2p = img2p;
    if (chara.hadou) {
      assets.image[chara.hadou] = chara.hadouPath || ('assets/image/' + chara.hadou + '.png');
    }
    if (chara.hadouSs) {
      assets.spritesheet[chara.hadouSs] = chara.hadouSsPath || ('assets/spritesheet/' + chara.hadouSs + '.json');
    }
    if (chara.ssPath) assets.spritesheet[chara.ss] = chara.ssPath;
    var voiceFiles = {
      hadou: 'assets/sound/hadou.mp3',
      shoryu: 'assets/sound/shoryu.mp3',
      tatsu: 'assets/sound/tatsu.mp3',
      shungoku: 'assets/sound/whoosh_heavy.mp3',
    };
    var voiceOverride = {
      murata: {
        hadou: 'assets/sound/hadou_murata.mp3',
        shoryu: 'assets/sound/shoryu_murata.mp3',
        tatsu: 'assets/sound/tatsu_murata.mp3',
        shungoku: 'assets/sound/shungoku_murata.mp3',
      },
      midare: {
        hadou: 'assets/sound/hadou_midare.mp3',
        shoryu: 'assets/sound/shoryu_midare.mp3',
        tatsu: 'assets/sound/tatsu_midare.mp3',
        shungoku: 'assets/sound/shungoku_midare.mp3',
      },
      asumi: {
        hadou: 'assets/sound/hadou_asumi.mp3',
        shoryu: 'assets/sound/shoryu_asumi.mp3',
        tatsu: 'assets/sound/tatsu_asumi.mp3',
        shungoku: 'assets/sound/shungoku_asumi.mp3',
      },
      bunbun: {
        hadou: 'assets/sound/hadou_bunbun.mp3',
        shoryu: 'assets/sound/shoryu_bunbun.mp3',
        tatsu: 'assets/sound/tatsu_bunbun.mp3',
        shungoku: 'assets/sound/shungoku_bunbun.mp3',
      },
      yasui: {
        hadou: 'assets/sound/hadou_yasui.mp3',
        shoryu: 'assets/sound/shoryu_yasui.mp3',
        tatsu: 'assets/sound/tatsu_yasui.mp3',
        shungoku: 'assets/sound/shungoku_yasui.mp3',
      },
    };
    Object.keys(voiceFiles).forEach(function (kind) {
      var path = (voiceOverride[chara.id] && voiceOverride[chara.id][kind]) || voiceFiles[kind];
      assets.sound[kind + '_' + chara.id] = path;
    });
  });
  return assets;
}
