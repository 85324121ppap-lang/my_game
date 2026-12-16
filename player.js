// プレイヤー：決まった数・今の値・キー・動き・描き方

const GRAVITY = 2000;
const JUMP_SPEED = 700;
const MOVE_SPEED = 300;
const MAX_JUMPS = 2;          // 地面を離れてから跳べる回数（2段ジャンプ）
const FALL_GRAVITY_RATE = 2;  // 落ちるときは、重力を何倍にするか
const MAX_HP = 1;             // HP の最大
const HIT_TIME = 1;           // 当たってから、当たらない時間（秒）

const player = {x: 80,y: 20,w: 32,h: 32,vx: 0,vy: 0,isGrounded: false,jumpsLeft: MAX_JUMPS,facing: 1,state: "idle",frameIndex: 0,frameTimer: 0,hp: MAX_HP,hitTimer: 0,aim: 0};
// コマを並べた画像（1コマ 32×32）
function resetPlayer() {player.x = 80;player.y = 20;player.vx = 0;player.vy = 0;player.isGrounded = false;player.jumpsLeft = MAX_JUMPS;player.facing = 1;player.state = "idle";player.frameIndex = 0;player.frameTimer = 0;player.hp = MAX_HP;player.hitTimer = 0;}

const playerImg = new Image();
playerImg.src = "7-3_bird.png";
const FRAME_SIZE = 32;    // 1コマの大きさ
const FRAME_TIME = 0.12;  // 1コマを見せる時間（秒）

// 状態ごとに、画像の何段目を使うか（row）と、コマの数（count）
const ANIMS = {
  idle: { row: 0, count: 2 },
  run:  { row: 1, count: 4 },
  jump: { row: 2, count: 2 },
  fall: { row: 3, count: 2 },
};

const keys = {};
document.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  // Wキー または スペースキー でジャンプ
  if ((e.code === "KeyW" || e.code === "Space") && player.jumpsLeft > 0) {
    player.vy = -JUMP_SPEED;
    player.jumpsLeft = player.jumpsLeft - 1;
  }
});
document.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

// 床とぶつかったら、位置を戻して、速さを決める
// 横に動いてブロックと重なったら、横だけ戻す（１１-５・１１-２と同じ）
function collideX() {
  for (const b of blocksOf()) {
    if (aabb(player, b)) {
      if (player.vx > 0) {
        player.x = b.x - player.w;     // 右へ動いていた：ブロックの左に戻す
      } else if (player.vx < 0) {
        player.x = b.x + b.w;          // 左へ動いていた：ブロックの右に戻す
      }
    }
  }
}
 
// 縦に動いてブロックと重なったら、縦だけ戻して、速さを決める（１１-５・１１-２と同じ）
function collideY() {
  player.isGrounded = false;
  for (const b of blocksOf()) {
    if (aabb(player, b)) {
      if (player.vy > 0) {
        player.y = b.y - player.h;     // 落ちていた：ブロックの上に乗せる
        player.vy = 0;
        player.isGrounded = true;
        player.jumpsLeft = MAX_JUMPS;  // 2段ジャンプの回数を戻す（６-６）
      } else if (player.vy < 0) {
        player.y = b.y + b.h;          // 上がっていた：ブロックの下に戻す
        player.vy = 0;
      }
    }
  }
}

// 状態を決める関数（状態を決めるのは、この関数だけ）
function decideState() {
  if (!player.isGrounded) {   // 空中にいて
    if (player.vy < 0) {      // 速さが上向き（vy がマイナス）なら
      return "jump";
    }
    return "fall";
  }
  if (player.vx !== 0) {      // 横の速さが 0 でなければ
    return "run";
  }
  return "idle";
}

// プレイヤーを動かす（★ main.js の update から呼ばれる）
function updatePlayer(dt) {
  // 横の速さをキーで決める → 速さが位置を変える（５-４と同じ形）
  player.vx = 0;
  // Dキー または 右矢印キー で右へ移動
  if (keys["KeyD"] || keys["ArrowRight"]) {
    player.vx = MOVE_SPEED;
  }
  // Aキー または 左矢印キー で左へ移動
  if (keys["KeyA"] || keys["ArrowLeft"]) {
    player.vx = -MOVE_SPEED;
  }
  player.x = player.x + player.vx * dt;
  collideX();                         // １１-５

  // 向き：動いているときだけ変える（止まったら、最後の向きのまま）
  if (player.vx > 0) {
    player.facing = 1;    // 右
  }
  if (player.vx < 0) {
    player.facing = -1;   // 左
  }
    // 照準の向き：プレイヤーの中心から見たマウスの角度（９-６）
  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;
  // マウスは画面の位置なので、camera.x を足してステージの位置にする（１１-５）
  player.aim = Math.atan2(mouse.y - pcy, mouse.x + camera.x - pcx);   // y の差が先
  const g = player.vy > 0 ? GRAVITY * FALL_GRAVITY_RATE : GRAVITY;
  player.vy = player.vy + g * dt;
  player.y = player.y + player.vy * dt;
  collideY();                         // １１-５

  // 動かし終わったら、今の状態を決める。状態が変わったら、コマを最初に戻す
  const newState = decideState();
  if (newState !== player.state) {
    player.state = newState;
    player.frameIndex = 0;
    player.frameTimer = 0;
  }

  // コマ送り（タイマーの形）：コマの数は、今の状態のもの
  player.frameTimer = player.frameTimer + dt;
  if (player.frameTimer >= FRAME_TIME) {
    player.frameIndex = (player.frameIndex + 1) % ANIMS[player.state].count;
    player.frameTimer = 0;
  }
}

// プレイヤーを描く（鳥の画像で描いている場合）
function drawPlayer() {
  if (player.hitTimer > 0) {
    ctx.globalAlpha = 0.4;   // 当たらない時間は、半透明で描く
  }
  const sx = player.frameIndex * FRAME_SIZE;
  const sy = ANIMS[player.state].row * FRAME_SIZE;

  ctx.save();
  ctx.translate(player.x + player.w / 2, player.y + player.h / 2);
  ctx.scale(player.facing, 1);
  ctx.drawImage(playerImg, sx, sy, FRAME_SIZE, FRAME_SIZE, -player.w / 2, -player.h / 2, player.w, player.h);
  ctx.restore();
  ctx.globalAlpha = 1;       // 半透明を元に戻す

  ctx.fillStyle = "#e8eeff";
  ctx.font = "14px monospace";
  ctx.fillText("vy = " + player.vy.toFixed(0) + "   jumpsLeft = " + player.jumpsLeft + "   state = " + player.state + "   frameIndex = " + player.frameIndex + "   hp = " + player.hp, 10, 20);
  ctx.fillText("aim = " + Math.round(player.aim * 180 / Math.PI), 10, 80);   // 照準の向き（度）（９-６）
}

// 砲身を描く：照準の向きに回して描く（９-６）（★ main.js の draw から呼ばれる）
function drawCannon() {
  ctx.save();                                                       // 道具の今の状態を覚えておく
  ctx.translate(player.x + player.w / 2, player.y + player.h / 2);  // 原点をキャラの中心へ移す
  ctx.rotate(player.aim);                                           // 照準の向きだけ回す
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(0, -3, 28, 6);                                       // 右向き（角度 0）に描く
  ctx.restore();                                                    // 道具の状態を元に戻す
}
