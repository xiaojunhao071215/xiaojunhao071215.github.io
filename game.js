// 贪吃蛇基础雏形：画布、蛇、食物、方向控制、碰撞与得分

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const startBtn = document.getElementById('startBtn');

const GRID = 20;                 // 每格像素
const COLS = canvas.width / GRID;
const ROWS = canvas.height / GRID;

let snake, dir, nextDir, food, score, running, timer;

function init() {
  snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
  dir = { x: 1, y: 0 };
  nextDir = dir;
  score = 0;
  scoreEl.textContent = score;
  placeFood();
}

function placeFood() {
  food = {
    x: Math.floor(Math.random() * COLS),
    y: Math.floor(Math.random() * ROWS)
  };
}

function step() {
  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  // 撞墙或撞到自己
  if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS ||
      snake.some(s => s.x === head.x && s.y === head.y)) {
    gameOver();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 食物
  ctx.fillStyle = 'red';
  ctx.fillRect(food.x * GRID, food.y * GRID, GRID - 2, GRID - 2);

  // 蛇
  ctx.fillStyle = 'green';
  snake.forEach(s => ctx.fillRect(s.x * GRID, s.y * GRID, GRID - 2, GRID - 2));
}

function gameOver() {
  running = false;
  clearInterval(timer);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = '24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('游戏结束 得分：' + score, canvas.width / 2, canvas.height / 2);
  startBtn.textContent = '重新开始';
}

function start() {
  init();
  running = true;
  draw();
  clearInterval(timer);
  timer = setInterval(step, 150);
  startBtn.textContent = '游戏中…';
}

document.addEventListener('keydown', e => {
  const map = {
    ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 }
  };
  const nd = map[e.code];
  if (!nd) return;
  // 禁止直接掉头
  if (nd.x !== -dir.x || nd.y !== -dir.y) nextDir = nd;
});

startBtn.addEventListener('click', start);
init();
draw();
