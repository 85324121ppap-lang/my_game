// 盾：作る・入れる・動かす・描く

const SHIELD_COUNT = 2;     // 盾の枚数（1枚にしたい場合は 1 にする）
const SHIELD_DIST = 45;     // プレイヤーの中心からの距離（px）
const SHIELD_SIZE = 16;     // 盾の大きさ（px）
const SHIELD_SPEED = 4;     // 回る速さ（ラジアン/秒）

let shieldAngle = 0;        // 今の角度

// ① 最初の値に戻す（★ main.js の resetGame から呼ばれる）
function resetShield() {
  shieldAngle = 0;
}

// 盾の今の場所を、四角（x・y・w・h）の配列にして返す
function getShields() {
  const shields = [];
  // プレイヤーの中心座標
  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;

  for (let i = 0; i < SHIELD_COUNT; i++) {
    // 盾が複数ある場合、等間隔にずらす（2枚なら反対側）
    const angle = shieldAngle + (Math.PI * 2 / SHIELD_COUNT) * i;
    const x = pcx + Math.cos(angle) * SHIELD_DIST;
    const y = pcy + Math.sin(angle) * SHIELD_DIST;

    shields.push({
      x: x - SHIELD_SIZE / 2,
      y: y - SHIELD_SIZE / 2,
      w: SHIELD_SIZE,
      h: SHIELD_SIZE
    });
  }
  return shields;
}

// ② 動かす：角度を増やす
function updateShield(dt) {
  shieldAngle = shieldAngle + SHIELD_SPEED * dt;
}

// ③ 当たり判定：敵に当たったら敵を倒す
function collideShieldWithEnemies() {
  const shields = getShields();
  for (const shield of shields) {
    for (const enemy of enemies) {
      if (aabb(shield, enemy)) {
        enemy.alive = false;      // 敵を倒すフラグを立てる
        score = score + 100;      // （おまけ）倒したらスコアを足す
        if (EFFECTS.sparks) {
          addSparks(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2);
        }
      }
    }
  }
  // alive が true の敵だけ残す（敵を消す）
  enemies = enemies.filter((enemy) => enemy.alive);
}

// ④ 描く
function drawShield() {
  ctx.fillStyle = "#38bdf8";      // 水色の盾
  for (const shield of getShields()) {
    ctx.fillRect(shield.x, shield.y, shield.w, shield.h);
  }
}
