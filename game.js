// 贪吃蛇：基础逻辑 + 最高分(本地存储) + 暂停/继续 + 速度递增 + 移动端方向按钮

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');

const GRID = 20;
const COLS = canvas.width / GRID;
const ROWS = canvas.height / GRID;
const BASE_SPEED = 150;   // 初始毫秒间隔
const MIN_SPEED = 70;      // 最快速度

let snake, dir, nextDir, food, score, best;
let running = false, paused = false, timer = null;

best = Number(localStorage.getItem('snake-best') || 0);
bestEl.textContent = best;

function init() {
  snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
  dir = { x: 1, y: 0 };
  nextDir = dir;
  score = 0;
  scoreEl.textContent = score;
  placeFood();
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS)
    };
  } while (snake.some(s => s.x === food.x && s.y === food.y));
}

function currentSpeed() {
  // 每得 50 分提速一档，最低 MIN_SPEED
  return Math.max(MIN_SPEED, BASE_SPEED - Math.floor(score / 50) * 10);
}

function restartTimer() {
  clearInterval(timer);
  timer = setInterval(step, currentSpeed());
}

function step() {
  if (paused) return;
  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS ||
      snake.some(s => s.x === head.x && s.y === head.y)) {
    gameOver();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      bestEl.textContent = best;
      localStorage.setItem('snake-best', best);
    }
    placeFood();
    restartTimer();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 网格淡线
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  for (let i = 1; i < COLS; i++) {
    ctx.beginPath();
    ctx.moveTo(i * GRID, 0);
    ctx.lineTo(i * GRID, canvas.height);
    ctx.stroke();
  }
  for (let i = 1; i < ROWS; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * GRID);
    ctx.lineTo(canvas.width, i * GRID);
    ctx.stroke();
  }

  // 食物
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.arc(food.x * GRID + GRID / 2, food.y * GRID + GRID / 2, GRID / 2 - 3, 0, Math.PI * 2);
  ctx.fill();

  // 蛇身，头部更亮
  snake.forEach((s, i) => {
    ctx.fillStyle = i === 0 ? '#2ecc71' : '#27ae60';
    ctx.fillRect(s.x * GRID + 1, s.y * GRID + 1, GRID - 2, GRID - 2);
  });
}

function gameOver() {
  running = false;
  paused = false;
  clearInterval(timer);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = '24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 10);
  ctx.font = '16px sans-serif';
  ctx.fillText('得分：' + score + '　最高分：' + best, canvas.width / 2, canvas.height / 2 + 20);
  startBtn.textContent = '重新开始';
  pauseBtn.disabled = true;
}

function start() {
  init();
  running = true;
  paused = false;
  draw();
  restartTimer();
  startBtn.textContent = '游戏中…';
  pauseBtn.disabled = false;
  pauseBtn.textContent = '暂停';
}

function togglePause() {
  if (!running) return;
  paused = !paused;
  pauseBtn.textContent = paused ? '继续' : '暂停';
}

function setDirection(nd) {
  if (nd.x !== -dir.x || nd.y !== -dir.y) nextDir = nd;
}

const KEYMAP = {
  ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 }
};

document.addEventListener('keydown', e => {
  if (e.code === 'Space') {
    e.preventDefault();
    togglePause();
    return;
  }
  const nd = KEYMAP[e.code];
  if (nd) setDirection(nd);
});

startBtn.addEventListener('click', start);
pauseBtn.addEventListener('click', togglePause);

// 移动端方向按钮
const DIRMAP = {
  up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
  left: { x: -1, y: 0 }, right: { x: 1, y: 0 }
};
document.querySelectorAll('.dpad button').forEach(btn => {
  btn.addEventListener('click', () => setDirection(DIRMAP[btn.dataset.dir]));
});

init();
draw();
