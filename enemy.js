// 敵：作る・入れる・動かす・描く（気づく敵）

const MAX_ENEMIES = 6;   // 敵は、同時にこの数まで

// ① 作る：敵を1体作って返す関数
function createEnemy(x, vx) {
  return {
    x: x,
    y: floor.y - 32,
    w: 32,
    h: 32,
    vx: vx,
    baseSpeed: Math.abs(vx), // 最初の速さ（大きさ）を覚えておく
    alive: true,
    type: "normal" // 基本は普通の敵にする
  };
}

// ② 入れる：敵をまとめて入れる配列
let enemies = [];
let spawnTimer = 0;   // 敵を出すタイマー
let nextSpawn = 2;    // 次の敵を出すまでの時間（秒）
// 最初の敵を入れ直す（★ main.js の resetGame から呼ばれる）
function resetEnemies() {
  enemies = [];
  spawnTimer = 0;
  nextSpawn = 2;
  enemies.push(createEnemy(200, 80));
  enemies.push(createEnemy(380, -120));
  enemies.push(createEnemy(540, 60));
  // ↑ 授業でくじの敵を足した人は、その行（const special = … から enemies.push(special); まで）もここへ
}

// 敵を時間で出す（タイマーの形・くり返す）
function spawnEnemies(dt) {
  spawnTimer = spawnTimer + dt;
  if (spawnTimer >= nextSpawn) {
    if (enemies.length < MAX_ENEMIES) {
      // 左の端か右の端か、くじで決める
      if (Math.random() < 0.5) {
        enemies.push(createEnemy(camera.x, 100));                      // 画面の左の端から、右へ（１１-５）
      } else {
        enemies.push(createEnemy(camera.x + canvas.width - 32, -100)); // 画面の右の端から、左へ（１１-５）
      }
    }
    spawnTimer = 0;
    nextSpawn = 1 + Math.random() * 2;   // 次は 1〜3 秒のどれか
  }
}

const special = createEnemy(300, 80); // 作る（ほかの敵と同じ）
special.type = "faster";              // この敵だけを「速くなる敵」にする
enemies.push(special);                // 入れる

// ③ 動かす：プレイヤーが近づくと速くなり、離れると元の速度に戻る
function updateEnemies(dt) {
  for (const enemy of enemies) {
    // プレイヤーとの距離を調べる
    const distance = Math.abs(
      (player.x + player.w / 2) - (enemy.x + enemy.w / 2)
    );

    // 4体目（type が "faster"）だけの処理
    if (enemy.type === "faster") {
      if (distance < 150) {
        // プレイヤーが近くに来たら速くする
        if (enemy.vx > 0) {
          enemy.vx += 50 * dt;
        } else if (enemy.vx < 0) {
          enemy.vx -= 50 * dt;
        }
      } else {
        // プレイヤーが遠くに行ったら元の速度に戻す（今の向きは保つ）
        if (enemy.vx > 0) {
          enemy.vx = enemy.baseSpeed;
        } else if (enemy.vx < 0) {
          enemy.vx = -enemy.baseSpeed;
        }
      }
    }

    // 敵を動かす
    enemy.x = enemy.x + enemy.vx * dt;

    // 端を越えたら、位置を戻して、向きを反対にする
    if (enemy.x < 0) {
      enemy.x = 0;
      enemy.vx = -enemy.vx;
    }
    if (enemy.x + enemy.w > STAGE_W) {      // ステージの右の端（１１-５）
      enemy.x = STAGE_W - enemy.w;my.w;
      enemy.vx = -enemy.vx;
    }
  }
}

// enemy.js：プレイヤーとぶつかったとき
function collideWithEnemies(prevBottom) {
  for (const enemy of enemies) {
    if (aabb(player, enemy) && prevBottom <= enemy.y && player.vy > 0) {
      enemy.alive = false;            // 上から踏んだ：倒す
      player.vy = -JUMP_SPEED / 2;
    } else if (aabb(player, enemy) && player.hitTimer <= 0) {
      player.hp = player.hp - 1;      // 横から当たった：HP を減らす（★ player.js の値を書き換える）
      player.hitTimer = HIT_TIME;     // しばらく当たらない
    }
  }
  enemies = enemies.filter((enemy) => enemy.alive);
}

// ④ 描く：配列の敵を1体ずつ描く
function drawEnemies() {
  for (const enemy of enemies) {
    // 敵の種類によって色を変える
    if (enemy.type === "faster") {
      ctx.fillStyle = "#ffd166"; // 気づく敵（4体目）の色
    } else {
      ctx.fillStyle = "#ff6b6b"; // 普通の敵（最初の3体）の色
    }
    ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
  }
  ctx.fillStyle = "#e8eeff";
  ctx.fillText("敵 = " + enemies.length, 10, 40);
}
