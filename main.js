// 全体の流れ：ゲームの状態を見て、動かす・描く

let gameState = "title";
let score = 0;             // 点数

// ゲームを最初の値に戻す（後から足す値も、ここに足す）
function resetGame() {
  resetPlayer();
//  resetEnemies();
  resetBars();               // ９-５
  resetBullets();
//  resetChasers();
  resetShield();
  resetEffects();
  score = 0;
}
// 始める：最初の値に戻してから、プレイ中にする
function startGame() {
  resetGame();
  gameState = "play";
}

// ゲーム全体のキーボードイベント処理
document.addEventListener("keydown", (e) => {
if (e.code === "Enter" && (gameState === "title" || gameState === "gameover" || gameState === "clear")) {
  startGame();
  }
  if (e.code === "KeyP") {
    if (gameState === "play") {
      gameState = "pause";
    } else if (gameState === "pause") {
      gameState = "play";
    }
  }
});

// タイトルとゲームオーバーでは、クリックでも始められる
canvas.addEventListener("pointerdown", () => {
  if (gameState === "title" || gameState === "gameover") {
    startGame();
  }
});

function update(dt) {
  if (gameState !== "play") {
    return;                 // プレイ中でなければ、動かさない
  }
  const prevBottom = player.y + player.h;
  updatePlayer(dt);
  updateCamera();
  updateShield(dt);              // ★ 盾を回す
  collideShieldWithEnemies();    // ★ 盾と敵の当たり判定（先に倒す！）

  // spawnEnemies(dt);
  // updateEnemies(dt);
  // collideWithEnemies(prevBottom);
  updateBars(dt);           // ９-５
  collideWithBars();        // ９-５
  updateBullets(dt);
  collideBullets();
  // updateChasers(dt);
  // collideWithChasers();     // １０-６
  updateEffects(dt);
  
  if (player.y > canvas.height) {
    player.hp = 0;
  }
  
  if (player.hp <= 0) {
    gameState = "gameover";
  }
  // ゴールの場所 goal を、goalOf() で出す（１１-６）
  const goal = goalOf();
  // もし goal があって、プレイヤーと goal が重なっていれば（aabb）
  if (goal && aabb(player, goal)) {
    // gameState を "clear" にする
    gameState = "clear";
    
    
  }
}

// 画面のまん中に文字を書く
function drawMessage(text, sub) {
  ctx.fillStyle = "#e8eeff";
  ctx.textAlign = "center";
  ctx.font = "32px sans-serif";
  ctx.fillText(text, canvas.width / 2, 150);
  ctx.font = "16px sans-serif";
  ctx.fillText(sub, canvas.width / 2, 190);
  ctx.textAlign = "left";   // ほかの文字のために戻す
  ctx.font = "14px monospace";
}

// 点数と HP（HUD）
function drawHud() {
  ctx.fillStyle = "#e8eeff";
  ctx.fillText("SCORE " + score, 500, 20);
  ctx.strokeStyle = "#e8eeff";
  ctx.strokeRect(500, 30, 120, 12);                       // HP バーの枠
  ctx.fillStyle = "#7ef5e1";
  ctx.fillRect(500, 30, 120 * player.hp / MAX_HP, 12);   // HP の分だけ塗る
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
 
  ctx.save();                    // ここから下は、ステージの位置で描く（１１-５）
  ctx.translate(-camera.x, 0);
  drawStage();
  if (gameState !== "title") {
    // drawEnemies();
    drawBars();               // ９-５
    // drawChasers();            // １０-６
    drawPlayer();
    drawCannon();             // ９-６
    drawBullets();            // １０-５
    drawShield();          
    drawEffects();            
  }
  ctx.restore();                 // ここから下は、画面の位置で描く（１１-５）
 
  if (gameState === "title") {
    drawMessage("my game", "Enter かクリックで始める");
    drawAim();
    return;
  }
  drawHud();
  if (gameState === "pause") {
    drawMessage("PAUSE", "P でつづける");
  }
  if (gameState === "gameover") {
    drawMessage("GAME OVER", "SCORE " + score + "　Enter でもう一度");
  }

  if (gameState === "clear") {
    drawMessage("STAGE CLEAR", "SCORE " + score + "　Enter かクリックでもう一度");   // １１-６
  }
  drawAim()
}
let last = performance.now();

function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.033);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);