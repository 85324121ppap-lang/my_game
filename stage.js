const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
// 持つもの：TILE・map・STAGE_W・floor・camera・blocksOf
// 毎回どう変えるか：updateCamera
// どう描くか：drawStage

// ステージ：マップ（データ）と、それを読む決まり（１１-５）
const TILE = 40;   // タイル1枚の大きさ（px）

// "#" はブロック、"G" はゴール（１１-６）、"." はなにもない。横 40 列 × 縦 9 行
const map = [
  "........................................", // 0行目
  "......................................G.", // 1行目（38列目：ゴール）
  ".....................................###", // 2行目（37〜39列目：ゴール足場）
  "............##.............#...#........", // 3行目（12〜13列目：高い壁 / 27列目・31列目：1マス足場）
  "............##..........................", // 4行目
  "............##........#.................", // 5行目（22列目：1マス足場）
  "....#.......##...#......................", // 6行目（4列目：1マス足場 / 17列目：1マス足場）
  "............##..........................", // 7行目
  "########.......###......................", // 8行目（8列目以降はほぼ地面なし・落ちたら即終了）
];

const STAGE_W = map[0].length * TILE;   // ステージの横の長さ（px）
const floor = { y: 320 };               // 地面の高さ（敵が歩く高さ）

const camera = { x: 0 };                // 画面の左の端が、ステージのどこか

// ブロックの場所を、四角の配列にして返す（１１-２と同じ）
function blocksOf() {
  const blocks = [];
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      if (map[row][col] === "#") {
        blocks.push({ x: col * TILE, y: row * TILE, w: TILE, h: TILE });
      }
    }
  }
  return blocks;
}
 
// ゴールの場所を、四角にして返す（１１-６）
function goalOf() {
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      if (map[row][col] === "G") {
        return { x: col * TILE, y: row * TILE, w: TILE, h: TILE };
      }
    }
  }
  return null;   // ゴールがないマップ
}

// カメラ：プレイヤーを追い、ステージの端で止める（１１-３と同じ）（★ main.js の update から呼ばれる）
function updateCamera() {
  camera.x = player.x + player.w / 2 - canvas.width / 2;
  if (camera.x < 0) {
    camera.x = 0;
  }
  if (camera.x > STAGE_W - canvas.width) {
    camera.x = STAGE_W - canvas.width;
  }
}

// ステージを描く（★ main.js の draw から呼ばれる）
function drawStage() {
  ctx.fillStyle = "#203060";
  for (const b of blocksOf()) {
    ctx.fillRect(b.x, b.y, b.w, b.h);
  }
  const goal = goalOf();
  if (goal) {
    ctx.fillStyle = "#7ef5e1";
    ctx.fillRect(goal.x, goal.y, goal.w, goal.h);
  }
}