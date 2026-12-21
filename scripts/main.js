
// ========================================
// FULL COURT - CHRISTMAS EDITION
// ========================================

// MOBILE NAVIGATION
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.querySelector(".main-nav");

menuToggle?.addEventListener("click", () => {
  mainNav.classList.toggle("open");
});

document.querySelectorAll(".main-nav a").forEach(link => {
  link.addEventListener("click", () => mainNav.classList.remove("open"));
});

// SCROLL REVEAL ANIMATIONS
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(element => {
  revealObserver.observe(element);
});

// BACK TO TOP
const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  backToTop.classList.toggle("visible", window.scrollY > 500);
}, { passive: true });

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// FALLING SNOW
const snowLayer = document.querySelector(".snow-layer");

for (let i = 0; i < 65; i++) {
  const flake = document.createElement("span");
  flake.className = "snowflake";
  flake.textContent = Math.random() > .5 ? "❄" : "·";
  flake.style.left = Math.random() * 100 + "%";
  flake.style.fontSize = (Math.random() * 12 + 7) + "px";
  flake.style.animationDuration = (Math.random() * 12 + 8) + "s";
  flake.style.animationDelay = (-Math.random() * 20) + "s";
  snowLayer.appendChild(flake);
}

// ========================================
// SANTA RUN GAME
// ========================================

const canvas = document.getElementById("santaGame");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("gameStartScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const startButton = document.getElementById("startGame");
const restartButton = document.getElementById("restartGame");
const jumpButton = document.getElementById("jumpButton");

const scoreDisplay = document.getElementById("gameScore");
const bestDisplay = document.getElementById("gameBest");
const finalScoreDisplay = document.getElementById("finalScore");

const W = canvas.width;
const H = canvas.height;
const groundY = 265;

let running = false;
let score = 0;
let best = Number(localStorage.getItem("santaRunBest") || 0);
let speed = 6;
let distance = 0;
let lastTime = 0;
let obstacleTimer = 0;
let nextObstacle = 1000;
let animationFrame = 0;
let gameTime = 0;

bestDisplay.textContent = String(best).padStart(5, "0");

const santa = {
  x: 105,
  y: groundY - 54,
  width: 46,
  height: 54,
  velocityY: 0,
  jumping: false,
  frame: 0
};

let obstacles = [];
let particles = [];
let backgroundStars = [];
let clouds = [];

for (let i = 0; i < 35; i++) {
  backgroundStars.push({
    x: Math.random() * W,
    y: Math.random() * 180,
    size: Math.random() * 2 + .5,
    phase: Math.random() * 6
  });
}

for (let i = 0; i < 5; i++) {
  clouds.push({
    x: Math.random() * W,
    y: 35 + Math.random() * 100,
    speed: .25 + Math.random() * .35
  });
}

function updateScoreboard() {
  scoreDisplay.textContent = String(score).padStart(5, "0");
  bestDisplay.textContent = String(best).padStart(5, "0");
}

function startGame() {
  score = 0;
  speed = 6;
  distance = 0;
  gameTime = 0;
  obstacleTimer = 0;
  nextObstacle = 1050;
  obstacles = [];
  particles = [];

  santa.y = groundY - santa.height;
  santa.velocityY = 0;
  santa.jumping = false;
  santa.frame = 0;

  running = true;
  lastTime = performance.now();

  startScreen.hidden = true;
  gameOverScreen.hidden = true;

  updateScoreboard();
  cancelAnimationFrame(animationFrame);
  animationFrame = requestAnimationFrame(gameLoop);
}

function jump() {
  if (!running || santa.jumping) return;

  santa.velocityY = -12.5;
  santa.jumping = true;

  createParticles(santa.x + 15, groundY, 7, "#e8f4ed");
}

function endGame() {
  if (!running) return;

  running = false;
  finalScoreDisplay.textContent = score;
  gameOverScreen.hidden = false;

  if (score > best) {
    best = score;
    localStorage.setItem("santaRunBest", best);
  }

  updateScoreboard();
}

function spawnCoal() {
  const size = 27 + Math.random() * 10;

  obstacles.push({
    x: W + 20,
    y: groundY - size,
    width: size,
    height: size,
    rotation: Math.random() * 6,
    spin: (Math.random() - .5) * .07
  });
}

function createParticles(x, y, amount, color) {
  for (let i = 0; i < amount; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - .5) * 5,
      vy: (Math.random() - .8) * 5,
      size: Math.random() * 4 + 2,
      life: 1,
      color
    });
  }
}

function rectangleCollision(a, b) {
  const padding = 8;

  return (
    a.x + padding < b.x + b.width &&
    a.x + a.width - padding > b.x &&
    a.y + padding < b.y + b.height &&
    a.y + a.height - padding > b.y
  );
}

function updateGame(dt) {
  const step = Math.min(dt / 16.67, 2.5);

  gameTime += dt;
  distance += speed * step;

  // Gradually increase difficulty.
  speed = Math.min(13, 6 + gameTime / 12000);

  // Santa's jumping physics.
  santa.velocityY += .55 * step;
  santa.y += santa.velocityY * step;

  if (santa.y >= groundY - santa.height) {
    santa.y = groundY - santa.height;
    santa.velocityY = 0;
    santa.jumping = false;
  }

  santa.frame += step;

  // Spawn coal obstacles.
  obstacleTimer += dt;

  if (obstacleTimer >= nextObstacle) {
    spawnCoal();
    obstacleTimer = 0;
    nextObstacle = 950 + Math.random() * 850;
    nextObstacle = Math.max(650, nextObstacle - gameTime * .015);
  }

  // Move coal.
  obstacles.forEach(obstacle => {
    obstacle.x -= speed * step;
    obstacle.rotation += obstacle.spin * step;

    if (rectangleCollision(santa, obstacle)) {
      createParticles(santa.x + 20, santa.y + 25, 20, "#ed5353");
      endGame();
    }
  });

  obstacles = obstacles.filter(obstacle => obstacle.x > -60);

  // Score for surviving.
  score += Math.floor(speed * step * .08);
  updateScoreboard();

  // Move clouds for parallax.
  clouds.forEach(cloud => {
    cloud.x -= cloud.speed * step;
    if (cloud.x < -100) {
      cloud.x = W + 100;
      cloud.y = 30 + Math.random() * 100;
    }
  });

  // Snow particles.
  particles.forEach(p => {
    p.x += p.vx * step;
    p.y += p.vy * step;
    p.vy += .12 * step;
    p.life -= .025 * step;
  });

  particles = particles.filter(p => p.life > 0);
}

// ========================================
// DRAWING THE GAME
// ========================================

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, "#102c38");
  gradient.addColorStop(.65, "#21483f");
  gradient.addColorStop(1, "#e5eee4");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // Moon.
  ctx.fillStyle = "#fff0c5";
  ctx.shadowColor = "#fff0c5";
  ctx.shadowBlur = 25;
  ctx.beginPath();
  ctx.arc(760, 65, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Stars.
  backgroundStars.forEach(star => {
    const glow = .45 + Math.sin(gameTime * .003 + star.phase) * .3;
    ctx.globalAlpha = glow;
    ctx.fillStyle = "#fff8df";
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Distant hills.
  ctx.fillStyle = "#153c35";
  ctx.beginPath();
  ctx.moveTo(0, 230);
  ctx.quadraticCurveTo(180, 140, 360, 225);
  ctx.quadraticCurveTo(570, 145, 900, 220);
  ctx.lineTo(900, H);
  ctx.lineTo(0, H);
  ctx.fill();

  // Clouds.
  clouds.forEach(cloud => {
    ctx.fillStyle = "#d5e9df";
    ctx.globalAlpha = .2;
    ctx.beginPath();
    ctx.arc(cloud.x, cloud.y, 18, 0, Math.PI * 2);
    ctx.arc(cloud.x + 20, cloud.y - 8, 23, 0, Math.PI * 2);
    ctx.arc(cloud.x + 43, cloud.y, 17, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function drawGround() {
  ctx.fillStyle = "#f3f5e9";
  ctx.fillRect(0, groundY, W, H - groundY);

  ctx.fillStyle = "#c9dfd1";
  ctx.fillRect(0, groundY, W, 5);

  // Moving snow tracks.
  ctx.fillStyle = "#a9cdbb";
  for (let i = 0; i < 30; i++) {
    const x = ((i * 47 - distance * 2) % (W + 47) + W + 47) % (W + 47);
    ctx.fillRect(x, groundY + 25 + (i % 3) * 12, 17, 2);
  }

  // Small Christmas trees in the background.
  for (let i = 0; i < 8; i++) {
    const x = ((i * 145 - distance * .35) % (W + 145) + W + 145) % (W + 145);

    ctx.fillStyle = "#164d37";
    ctx.beginPath();
    ctx.moveTo(x, 205);
    ctx.lineTo(x - 18, 242);
    ctx.lineTo(x + 18, 242);
    ctx.fill();

    ctx.fillStyle = "#d6b45d";
    ctx.fillRect(x - 2, 240, 4, 9);
  }
}

function drawSanta() {
  ctx.save();

  const runningBob = santa.jumping ? 0 : Math.sin(santa.frame * .25) * 2;
  const drawY = santa.y + runningBob;

  ctx.font = "49px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Shadow.
  ctx.fillStyle = "#15332833";
  ctx.beginPath();
  ctx.ellipse(santa.x + 23, groundY + 3, santa.jumping ? 12 : 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Santa emoji character.
  ctx.fillText("🎅", santa.x + 23, drawY + 29);

  ctx.restore();
}

function drawCoal(obstacle) {
  ctx.save();
  ctx.translate(
    obstacle.x + obstacle.width / 2,
    obstacle.y + obstacle.height / 2
  );
  ctx.rotate(obstacle.rotation);

  // Coal shadow.
  ctx.fillStyle = "#0004";
  ctx.beginPath();
  ctx.ellipse(2, 12, obstacle.width * .55, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Coal shape.
  ctx.fillStyle = "#20272a";
  ctx.strokeStyle = "#687477";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(-14, -12);
  ctx.lineTo(-4, -18);
  ctx.lineTo(12, -12);
  ctx.lineTo(17, 2);
  ctx.lineTo(7, 16);
  ctx.lineTo(-11, 13);
  ctx.lineTo(-18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#536064";
  ctx.beginPath();
  ctx.moveTo(-8, -9);
  ctx.lineTo(1, -14);
  ctx.lineTo(7, -8);
  ctx.lineTo(-3, -4);
  ctx.fill();

  ctx.restore();
}

function drawParticles() {
  particles.forEach(p => {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function drawGame() {
  drawBackground();
  drawGround();

  obstacles.forEach(drawCoal);
  drawSanta();
  drawParticles();

  // Speed indicator.
  ctx.fillStyle = "#ffffffaa";
  ctx.font = "bold 12px Arial";
  ctx.textAlign = "right";
  ctx.fillText("SPEED " + speed.toFixed(1), W - 20, 25);
}

function gameLoop(timestamp) {
  if (!running) return;

  const dt = Math.min(timestamp - lastTime, 40);
  lastTime = timestamp;

  updateGame(dt);
  drawGame();

  if (running) {
    animationFrame = requestAnimationFrame(gameLoop);
  }
}

// ========================================
// GAME CONTROLS
// ========================================

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);

jumpButton.addEventListener("pointerdown", event => {
  event.preventDefault();
  jump();
});

canvas.addEventListener("pointerdown", event => {
  if (running) jump();
});

window.addEventListener("keydown", event => {
  if (["Space", "ArrowUp", "KeyW"].includes(event.code)) {
    if (running) {
      event.preventDefault();
      jump();
    } else if (!event.repeat && !gameOverScreen.hidden) {
      event.preventDefault();
      startGame();
    }
  }
});

// Initial game scene.
drawGame();
