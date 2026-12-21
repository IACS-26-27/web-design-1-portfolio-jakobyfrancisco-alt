
// =============================================
// JAKOBY PORTFOLIO - CHRISTMAS INTERACTIONS
// =============================================

// ---------------------------------------------
// MOBILE NAVIGATION
// ---------------------------------------------

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".main-nav a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// ---------------------------------------------
// SCROLL PROGRESS + BACK TO TOP
// ---------------------------------------------

const progressBar = document.getElementById("scrollProgress");
const backToTop = document.getElementById("backToTop");

function updateScrollProgress() {
  const maxScroll =
    document.documentElement.scrollHeight - window.innerHeight;

  const percentage = maxScroll > 0
    ? (window.scrollY / maxScroll) * 100
    : 0;

  progressBar.style.width = percentage + "%";
  backToTop.classList.toggle("visible", window.scrollY > 450);
}

window.addEventListener("scroll", updateScrollProgress, {
  passive: true
});

updateScrollProgress();

backToTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

// ---------------------------------------------
// SCROLL REVEAL ANIMATIONS
// ---------------------------------------------

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const parent = entry.target.parentElement;
      const siblings = parent
        ? [...parent.children].filter(child => child.classList.contains("reveal"))
        : [];

      const index = Math.max(0, siblings.indexOf(entry.target));

      entry.target.style.setProperty(
        "--reveal-delay",
        Math.min(index * 100, 500) + "ms"
      );

      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -35px 0px"
  });

  revealElements.forEach(element => revealObserver.observe(element));
} else {
  revealElements.forEach(element => element.classList.add("visible"));
}

// ---------------------------------------------
// HERO PARALLAX
// ---------------------------------------------

const hero = document.querySelector(".hero");
const heroContent = document.querySelector(".hero-content");
const heroArt = document.querySelector(".hero-art");

let scrollFramePending = false;

window.addEventListener("scroll", () => {
  if (scrollFramePending) return;
  scrollFramePending = true;

  requestAnimationFrame(() => {
    if (hero && window.scrollY < hero.offsetHeight) {
      const movement = window.scrollY;

      if (heroContent) {
        heroContent.style.transform =
          `translate3d(0, ${movement * 0.15}px, 0)`;
      }

      if (heroArt) {
        heroArt.style.marginTop = `${movement * 0.08}px`;
      }
    }

    scrollFramePending = false;
  });
}, { passive: true });

// ---------------------------------------------
// SNOWFALL
// ---------------------------------------------

const snowLayer = document.querySelector(".snow-layer");

for (let i = 0; i < 65; i++) {
  const flake = document.createElement("span");

  flake.className = "snowflake";
  flake.textContent = Math.random() > 0.5 ? "❄" : "·";
  flake.style.left = Math.random() * 100 + "%";
  flake.style.fontSize = (Math.random() * 12 + 7) + "px";
  flake.style.animationDuration = (Math.random() * 12 + 8) + "s";
  flake.style.animationDelay = (-Math.random() * 20) + "s";

  snowLayer.appendChild(flake);
}

// =============================================
// SECRET EASTER EGG
// =============================================

const secretGame = document.getElementById("secretGame");
const secretUnlock = document.getElementById("secretUnlock");
const closeSecret = document.getElementById("closeSecret");

let snowflakeClicks = 0;
let snowflakeResetTimer;
let secretWord = "";

function openSecretGame() {
  if (secretGame.classList.contains("open")) return;

  secretGame.classList.add("open");
  secretGame.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  drawGame();
}

function closeSecretGame() {
  secretGame.classList.remove("open");
  secretGame.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  stopGame();
}

secretUnlock.addEventListener("click", event => {
  event.preventDefault();

  snowflakeClicks++;

  secretUnlock.style.transform =
    `rotate(${snowflakeClicks * 72}deg) scale(1.25)`;

  clearTimeout(snowflakeResetTimer);

  snowflakeResetTimer = setTimeout(() => {
    snowflakeClicks = 0;
    secretUnlock.style.transform = "";
  }, 2000);

  if (snowflakeClicks >= 5) {
    snowflakeClicks = 0;
    secretUnlock.style.transform = "";
    openSecretGame();
  }
});

window.addEventListener("keydown", event => {
  if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
    secretWord = (secretWord + event.key.toUpperCase()).slice(-5);

    if (secretWord === "SANTA") {
      secretWord = "";
      openSecretGame();
    }
  }

  if (
    event.key === "Escape" &&
    secretGame.classList.contains("open")
  ) {
    closeSecretGame();
  }
});

closeSecret.addEventListener("click", closeSecretGame);

secretGame.addEventListener("click", event => {
  if (event.target === secretGame) closeSecretGame();
});

// =============================================
// SANTA'S LAST DELIVERY - GAME
// =============================================

const canvas = document.getElementById("santaGame");
const ctx = canvas.getContext("2d");

const W = canvas.width;
const H = canvas.height;
const GROUND = 300;

const startScreen = document.getElementById("gameStartScreen");
const gameOverScreen = document.getElementById("gameOverScreen");

const startButton = document.getElementById("startGame");
const restartButton = document.getElementById("restartGame");

const scoreDisplay = document.getElementById("gameScore");
const giftDisplay = document.getElementById("giftScore");
const bestDisplay = document.getElementById("gameBest");
const shieldDisplay = document.getElementById("shieldStatus");
const finalScoreDisplay = document.getElementById("finalScore");
const gameOverTitle = document.getElementById("gameOverTitle");

const mobileJump = document.getElementById("mobileJump");
const mobileSlide = document.getElementById("mobileSlide");
const mobileThrow = document.getElementById("mobileThrow");

let running = false;
let score = 0;
let gifts = 0;
let best = Number(localStorage.getItem("santaSecretBest") || 0);

let speed = 6;
let elapsed = 0;
let lastFrame = 0;
let spawnTimer = 0;
let nextSpawn = 1100;
let frameId = 0;

let shieldTimer = 0;
let damageTimer = 0;
let distance = 0;

bestDisplay.textContent = String(best).padStart(5, "0");

// ---------------------------------------------
// PLAYER
// ---------------------------------------------

const santa = {
  x: 105,
  y: GROUND - 58,
  width: 48,
  height: 58,
  velocityY: 0,
  jumps: 0,
  sliding: false,
  slideTimer: 0,
  throwCooldown: 0,
  invulnerable: 0,
  animation: 0
};

// ---------------------------------------------
// GAME OBJECTS
// ---------------------------------------------

let obstacles = [];
let presents = [];
let snowballs = [];
let particles = [];

const stars = [];
const snow = [];

for (let i = 0; i < 45; i++) {
  stars.push({
    x: Math.random() * W,
    y: Math.random() * 190,
    size: Math.random() * 2 + 0.5,
    phase: Math.random() * 6
  });
}

for (let i = 0; i < 55; i++) {
  snow.push({
    x: Math.random() * W,
    y: Math.random() * H,
    size: Math.random() * 2 + 1,
    drift: Math.random() * 0.8 + 0.3
  });
}

// ---------------------------------------------
// SCOREBOARD
// ---------------------------------------------

function updateHUD() {
  scoreDisplay.textContent = String(score).padStart(5, "0");
  giftDisplay.textContent = gifts;
  bestDisplay.textContent = String(best).padStart(5, "0");

  shieldDisplay.textContent = shieldTimer > 0
    ? "SHIELD: " + Math.ceil(shieldTimer / 1000) + "s"
    : "SHIELD: OFF";
}

// ---------------------------------------------
// RESET + START + STOP
// ---------------------------------------------

function resetGame() {
  score = 0;
  gifts = 0;
  speed = 6;
  elapsed = 0;
  distance = 0;

  spawnTimer = 0;
  nextSpawn = 1100;

  shieldTimer = 0;
  damageTimer = 0;

  obstacles = [];
  presents = [];
  snowballs = [];
  particles = [];

  santa.y = GROUND - santa.height;
  santa.velocityY = 0;
  santa.jumps = 0;
  santa.sliding = false;
  santa.slideTimer = 0;
  santa.throwCooldown = 0;
  santa.invulnerable = 0;
  santa.animation = 0;

  updateHUD();
}

function startGame() {
  resetGame();

  running = true;
  startScreen.hidden = true;
  gameOverScreen.hidden = true;

  lastFrame = performance.now();

  cancelAnimationFrame(frameId);
  frameId = requestAnimationFrame(gameLoop);
}

function stopGame() {
  running = false;
  cancelAnimationFrame(frameId);
}

function endGame(reason) {
  if (!running) return;

  running = false;

  if (score > best) {
    best = score;
    localStorage.setItem("santaSecretBest", String(best));
  }

  finalScoreDisplay.textContent = score;
  gameOverTitle.textContent = reason || "DELIVERY FAILED!";

  updateHUD();

  gameOverScreen.hidden = false;
  drawGame();
}

// ---------------------------------------------
// PLAYER MOVEMENT
// ---------------------------------------------

function jump() {
  if (!running || santa.jumps >= 2) return;

  santa.sliding = false;
  santa.slideTimer = 0;

  santa.velocityY = santa.jumps === 0 ? -12.5 : -10.5;
  santa.jumps++;

  createParticles(
    santa.x + 22,
    santa.y + santa.height,
    8,
    "#eaf8ff"
  );
}

function slide() {
  if (!running) return;

  const onGround = santa.y >= GROUND - santa.height - 2;

  if (!onGround) return;

  santa.sliding = true;
  santa.slideTimer = 550;
}

function throwSnowball() {
  if (!running || santa.throwCooldown > 0) return;

  santa.throwCooldown = 430;

  snowballs.push({
    x: santa.x + 42,
    y: santa.y + (santa.sliding ? 39 : 25),
    radius: 9,
    velocityX: 12,
    life: 100
  });

  createParticles(
    santa.x + 42,
    santa.y + 25,
    5,
    "#d9f5ff"
  );
}

// ---------------------------------------------
// PARTICLES
// ---------------------------------------------

function createParticles(x, y, amount, color) {
  for (let i = 0; i < amount; i++) {
    particles.push({
      x,
      y,
      velocityX: (Math.random() - 0.5) * 6,
      velocityY: (Math.random() - 0.8) * 6,
      size: Math.random() * 4 + 2,
      life: 1,
      color
    });
  }
}

// ---------------------------------------------
// SPAWNING OBJECTS
// ---------------------------------------------

function spawnObstacle() {
  const choice = Math.random();

  if (choice < 0.48) {
    const size = 28 + Math.random() * 12;

    obstacles.push({
      type: "coal",
      x: W + 30,
      y: GROUND - size,
      width: size,
      height: size,
      rotation: Math.random() * 5,
      spin: (Math.random() - 0.5) * 0.08
    });

  } else if (choice < 0.78) {
    obstacles.push({
      type: "icicle",
      x: W + 30,
      y: 180,
      width: 30,
      height: 75,
      rotation: 0,
      spin: 0
    });

  } else {
    obstacles.push({
      type: "snowman",
      x: W + 30,
      y: GROUND - 48,
      width: 43,
      height: 48,
      rotation: 0,
      spin: 0
    });
  }
}

function spawnPresent() {
  presents.push({
    x: W + 20,
    y: 135 + Math.random() * 100,
    width: 25,
    height: 27,
    rotation: 0
  });
}

function spawnShield() {
  obstacles.push({
    type: "shield",
    x: W + 20,
    y: 135 + Math.random() * 85,
    width: 30,
    height: 30,
    rotation: 0,
    spin: 0
  });
}

// ---------------------------------------------
// COLLISION
// ---------------------------------------------

function rectangleCollision(a, b, padding = 0) {
  return (
    a.x + padding < b.x + b.width &&
    a.x + a.width - padding > b.x &&
    a.y + padding < b.y + b.height &&
    a.y + a.height - padding > b.y
  );
}

function playerBox() {
  if (santa.sliding) {
    return {
      x: santa.x + 3,
      y: santa.y + 29,
      width: santa.width + 3,
      height: 28
    };
  }

  return {
    x: santa.x + 6,
    y: santa.y + 5,
    width: santa.width - 12,
    height: santa.height - 8
  };
}

// ---------------------------------------------
// UPDATE GAME
// ---------------------------------------------

function updateGame(dt) {
  const step = Math.min(dt / 16.67, 2.5);

  elapsed += dt;
  distance += speed * step;

  // Difficulty increases over time.
  speed = Math.min(14, 6 + elapsed / 14000);

  // Score increases as Santa survives.
  score += Math.floor(speed * step * 0.09);

  // Jump physics.
  if (!santa.sliding) {
    santa.velocityY += 0.56 * step;
    santa.y += santa.velocityY * step;
  } else {
    santa.slideTimer -= dt;

    if (santa.slideTimer <= 0) {
      santa.sliding = false;
    }
  }

  // Landing.
  if (santa.y >= GROUND - santa.height) {
    santa.y = GROUND - santa.height;
    santa.velocityY = 0;
    santa.jumps = 0;
  }

  santa.animation += step;
  santa.throwCooldown = Math.max(0, santa.throwCooldown - dt);
  santa.invulnerable = Math.max(0, santa.invulnerable - dt);

  shieldTimer = Math.max(0, shieldTimer - dt);
  damageTimer = Math.max(0, damageTimer - dt);

  // Spawn obstacles.
  spawnTimer += dt;

  if (spawnTimer >= nextSpawn) {
    spawnObstacle();
    spawnTimer = 0;

    nextSpawn = Math.max(
      580,
      1200 + Math.random() * 500 - elapsed * 0.012
    );

    if (Math.random() < 0.55) {
      spawnPresent();
    }

    if (Math.random() < 0.13) {
      spawnShield();
    }
  }

  const player = playerBox();

  // Move obstacles and check collisions.
  obstacles.forEach(obstacle => {
    obstacle.x -= speed * step;
    obstacle.rotation += obstacle.spin * step;

    if (obstacle.remove) return;

    if (!rectangleCollision(player, obstacle, 6)) return;

    // Shield pickup.
    if (obstacle.type === "shield") {
      shieldTimer = 7000;
      obstacle.remove = true;

      createParticles(
        obstacle.x,
        obstacle.y,
        20,
        "#80e8ff"
      );

      return;
    }

    // Shield protects from one hit.
    if (shieldTimer > 0 || santa.invulnerable > 0) {
      shieldTimer = 0;
      santa.invulnerable = 1100;
      damageTimer = 350;
      obstacle.remove = true;

      createParticles(
        obstacle.x,
        obstacle.y,
        20,
        "#ffd47a"
      );

      return;
    }

    endGame("COAL GOT YOU!");
  });

  obstacles = obstacles.filter(obstacle =>
    obstacle.x > -100 && !obstacle.remove
  );

  // Move snowballs and destroy obstacles.
  snowballs.forEach(ball => {
    ball.x += ball.velocityX * step;
    ball.life -= step;

    obstacles.forEach(obstacle => {
      if (obstacle.remove || obstacle.type === "shield") return;

      const hit =
        ball.x + ball.radius > obstacle.x &&
        ball.x - ball.radius < obstacle.x + obstacle.width &&
        ball.y + ball.radius > obstacle.y &&
        ball.y - ball.radius < obstacle.y + obstacle.height;

      if (hit) {
        obstacle.remove = true;
        ball.life = 0;
        score += 50;

        createParticles(
          obstacle.x + obstacle.width / 2,
          obstacle.y + obstacle.height / 2,
          15,
          "#eaf8ff"
        );
      }
    });
  });

  snowballs = snowballs.filter(ball =>
    ball.life > 0 && ball.x < W + 30
  );

  obstacles = obstacles.filter(obstacle =>
    obstacle.x > -100 && !obstacle.remove
  );

  // Move and collect presents.
  presents.forEach(present => {
    present.x -= speed * step;
    present.rotation += 0.04 * step;

    if (rectangleCollision(player, present)) {
      gifts++;
      score += 100;
      present.remove = true;

      createParticles(
        present.x,
        present.y,
        18,
        "#ffd47a"
      );
    }
  });

  presents = presents.filter(present =>
    present.x > -50 && !present.remove
  );

  // Ambient snow.
  snow.forEach(flake => {
    flake.x -= (speed * 0.15 + flake.drift) * step;
    flake.y += flake.drift * step;

    if (flake.x < 0) flake.x = W;
    if (flake.y > H) flake.y = 0;
  });

  // Particle movement.
  particles.forEach(particle => {
    particle.x += particle.velocityX * step;
    particle.y += particle.velocityY * step;
    particle.velocityY += 0.12 * step;
    particle.life -= 0.025 * step;
  });

  particles = particles.filter(particle => particle.life > 0);

  updateHUD();
}

// =============================================
// DRAW THE GAME
// =============================================

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);

  gradient.addColorStop(0, "#102d43");
  gradient.addColorStop(0.6, "#275b5a");
  gradient.addColorStop(1, "#dcece5");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // Moon glow.
  ctx.fillStyle = "#fff0c9";
  ctx.shadowColor = "#fff0c9";
  ctx.shadowBlur = 28;

  ctx.beginPath();
  ctx.arc(770, 65, 27, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;

  // Stars.
  stars.forEach(star => {
    ctx.globalAlpha =
      0.5 + Math.sin(elapsed * 0.003 + star.phase) * 0.3;

    ctx.fillStyle = "#fff9dc";
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalAlpha = 1;

  // Distant hills.
  ctx.fillStyle = "#16443c";
  ctx.beginPath();
  ctx.moveTo(0, 245);
  ctx.quadraticCurveTo(180, 155, 350, 238);
  ctx.quadraticCurveTo(600, 145, 900, 235);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.fill();

  // Background trees.
  for (let i = 0; i < 9; i++) {
    const x = (
      (i * 130 - distance * 0.25) % 1100 + 1100
    ) % 1100 - 100;

    ctx.fillStyle = "#0d342c";
    ctx.beginPath();
    ctx.moveTo(x, 210);
    ctx.lineTo(x - 22, 258);
    ctx.lineTo(x + 22, 258);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#d6b45d";
    ctx.fillRect(x - 2, 255, 4, 8);
  }

  // Snow-covered floor.
  ctx.fillStyle = "#f0f5eb";
  ctx.fillRect(0, GROUND, W, H - GROUND);

  ctx.fillStyle = "#b8d8c8";
  ctx.fillRect(0, GROUND, W, 5);

  // Moving snow marks.
  ctx.fillStyle = "#b9d3c5";

  for (let i = 0; i < 30; i++) {
    const x = (
      (i * 47 - distance * 0.15) % 950 + 950
    ) % 950;

    ctx.fillRect(x, GROUND + 22 + (i % 3) * 13, 16, 2);
  }

  // Falling snow.
  snow.forEach(flake => {
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = "#ffffff";

    ctx.beginPath();
    ctx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalAlpha = 1;
}

function drawPresent(present) {
  ctx.save();

  ctx.translate(
    present.x + present.width / 2,
    present.y + present.height / 2
  );

  ctx.rotate(present.rotation);

  ctx.fillStyle = "#e64e53";
  ctx.fillRect(-11, -10, 22, 21);

  ctx.fillStyle = "#ffd47a";
  ctx.fillRect(-3, -10, 6, 21);
  ctx.fillRect(-11, -2, 22, 4);

  ctx.restore();
}

function drawObstacle(obstacle) {
  ctx.save();

  ctx.translate(
    obstacle.x + obstacle.width / 2,
    obstacle.y + obstacle.height / 2
  );

  ctx.rotate(obstacle.rotation);

  if (obstacle.type === "coal") {
    ctx.fillStyle = "#252b2e";
    ctx.strokeStyle = "#829096";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-15, -12);
    ctx.lineTo(-5, -19);
    ctx.lineTo(12, -12);
    ctx.lineTo(17, 3);
    ctx.lineTo(6, 16);
    ctx.lineTo(-12, 13);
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
  }

  if (obstacle.type === "icicle") {
    ctx.fillStyle = "#b9e9f1";
    ctx.strokeStyle = "#e8ffff";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-14, -37);
    ctx.lineTo(14, -37);
    ctx.lineTo(0, 38);
    ctx.closePath();

    ctx.fill();
    ctx.stroke();
  }

  if (obstacle.type === "snowman") {
    ctx.fillStyle = "#f5ffff";

    ctx.beginPath();
    ctx.arc(0, 8, 19, 0, Math.PI * 2);
    ctx.arc(0, -13, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#d94d45";
    ctx.fillRect(-12, -25, 24, 6);
    ctx.fillRect(-8, -39, 16, 15);

    ctx.fillStyle = "#252b2e";
    ctx.beginPath();
    ctx.arc(-4, -15, 2, 0, Math.PI * 2);
    ctx.arc(4, -15, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  if (obstacle.type === "shield") {
    ctx.fillStyle = "#70dfff";
    ctx.strokeStyle = "#eaffff";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.lineTo(15, -9);
    ctx.lineTo(12, 9);
    ctx.lineTo(0, 18);
    ctx.lineTo(-12, 9);
    ctx.lineTo(-15, -9);
    ctx.closePath();

    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawSnowball(ball) {
  ctx.save();

  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "#a7efff";
  ctx.shadowBlur = 12;

  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSanta() {
  ctx.save();

  const blinking =
    santa.invulnerable > 0 &&
    Math.floor(elapsed / 80) % 2 === 0;

  ctx.globalAlpha = blinking ? 0.4 : 1;

  const bodyY = santa.sliding ? santa.y + 22 : santa.y;

  // Shadow.
  ctx.fillStyle = "#15332855";
  ctx.beginPath();
  ctx.ellipse(
    santa.x + 24,
    GROUND + 3,
    santa.sliding ? 15 : 22,
    5,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Santa's coat.
  ctx.fillStyle = "#9f3036";

  ctx.beginPath();
  ctx.roundRect(
    santa.x + 5,
    bodyY + 15,
    38,
    santa.sliding ? 22 : 40,
    10
  );
  ctx.fill();

  // Coat trim.
  ctx.fillStyle = "#fff3df";
  ctx.fillRect(
    santa.x + 5,
    bodyY + (santa.sliding ? 25 : 30),
    38,
    5
  );

  // Santa's face and hat.
  ctx.font = "32px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🎅", santa.x + 25, bodyY + 15);

  // Shield glow.
  if (shieldTimer > 0) {
    ctx.strokeStyle = "#80e8ff";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#80e8ff";
    ctx.shadowBlur = 18;

    ctx.beginPath();
    ctx.ellipse(
      santa.x + 25,
      bodyY + 28,
      34,
      35,
      0,
      0,
      Math.PI * 2
    );

    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

function drawParticles() {
  particles.forEach(particle => {
    ctx.globalAlpha = Math.max(0, particle.life);
    ctx.fillStyle = particle.color;

    ctx.beginPath();
    ctx.arc(
      particle.x,
      particle.y,
      particle.size,
      0,
      Math.PI * 2
    );
    ctx.fill();
  });

  ctx.globalAlpha = 1;
}

function drawGame() {
  drawBackground();

  presents.forEach(drawPresent);
  obstacles.forEach(drawObstacle);
  snowballs.forEach(drawSnowball);

  drawSanta();
  drawParticles();

  // Game title.
  ctx.fillStyle = "#ffffffcc";
  ctx.font = "bold 12px Arial";
  ctx.textAlign = "right";
  ctx.fillText("NORTH POLE DELIVERY", W - 18, 24);

  // Speed meter.
  ctx.textAlign = "left";
  ctx.fillText("SPEED " + speed.toFixed(1), 18, 24);

  // Damage flash.
  if (damageTimer > 0) {
    ctx.fillStyle = `rgba(255,255,255,${damageTimer / 1000})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// ---------------------------------------------
// GAME LOOP
// ---------------------------------------------

function gameLoop(timestamp) {
  if (!running) return;

  const dt = Math.min(timestamp - lastFrame, 40);
  lastFrame = timestamp;

  updateGame(dt);
  drawGame();

  if (running) {
    frameId = requestAnimationFrame(gameLoop);
  }
}

// =============================================
// GAME CONTROLS
// =============================================

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);

mobileJump.addEventListener("pointerdown", event => {
  event.preventDefault();
  jump();
});

mobileSlide.addEventListener("pointerdown", event => {
  event.preventDefault();
  slide();
});

mobileThrow.addEventListener("pointerdown", event => {
  event.preventDefault();
  throwSnowball();
});

// Canvas tap / click jumps.
canvas.addEventListener("pointerdown", () => {
  if (running) jump();
});

// Keyboard controls.
window.addEventListener("keydown", event => {
  if (!secretGame.classList.contains("open")) return;

  if (
    ["Space", "ArrowUp", "ArrowDown"].includes(event.code) &&
    running
  ) {
    event.preventDefault();
  }

  if (event.repeat) return;

  if (
    event.code === "Space" ||
    event.code === "ArrowUp" ||
    event.code === "KeyW"
  ) {
    jump();
  }

  if (
    event.code === "ArrowDown" ||
    event.code === "KeyS"
  ) {
    slide();
  }

  if (event.code === "KeyX") {
    throwSnowball();
  }
});

// Draw the game before it starts.
drawGame();

// =====================================
// SECRET EASTER EGG #2 — NOEL
// =====================================

let noelSequence = "";
let jinglePlaying = false;

window.addEventListener("keydown", (event) => {
  if (
    event.target.tagName === "INPUT" ||
    event.target.tagName === "TEXTAREA"
  ) return;

  if (event.key.length !== 1) return;

  noelSequence = (noelSequence + event.key.toUpperCase()).slice(-4);

  if (noelSequence === "NOEL" && !jinglePlaying) {
    noelSequence = "";
    playChristmasJingle();
  }
});

async function playChristmasJingle() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    alert("Your browser does not support this audio feature.");
    return;
  }

  jinglePlaying = true;

  try {
    const audio = new AudioContextClass();
    await audio.resume();

    // A cheerful, original Christmas melody
    const notes = [
      [659, 0, 0.25],
      [659, 0.3, 0.25],
      [659, 0.6, 0.4],
      [659, 1.1, 0.25],
      [659, 1.4, 0.25],
      [659, 1.7, 0.4],
      [659, 2.2, 0.25],
      [784, 2.5, 0.25],
      [523, 2.8, 0.25],
      [587, 3.1, 0.25],
      [659, 3.4, 0.5],
      [698, 4.0, 0.25],
      [698, 4.3, 0.25],
      [698, 4.6, 0.4],
      [698, 5.1, 0.25],
      [659, 5.4, 0.25],
      [659, 5.7, 0.25],
      [659, 6.0, 0.25],
      [587, 6.3, 0.25],
      [587, 6.6, 0.25],
      [659, 6.9, 0.25],
      [587, 7.2, 0.25],
      [784, 7.5, 0.6]
    ];

    notes.forEach(([frequency, delay, duration]) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;

      oscillator.connect(gain);
      gain.connect(audio.destination);

      const start = audio.currentTime + delay;

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.15, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        start + duration
      );

      oscillator.start(start);
      oscillator.stop(start + duration + 0.05);
    });

    showChristmasMessage();

    setTimeout(() => {
      audio.close();
      jinglePlaying = false;
    }, 8500);

  } catch (error) {
    console.error("Christmas jingle error:", error);
    jinglePlaying = false;
  }
}

function showChristmasMessage() {
  const message = document.createElement("div");

  message.innerHTML = "🎄 YOU FOUND THE SECRET JINGLE! 🎅<br>HO HO HO!";

  Object.assign(message.style, {
    position: "fixed",
    top: "25px",
    left: "50%",
    transform: "translateX(-50%)",
    background: "#b51f35",
    color: "white",
    padding: "18px 25px",
    border: "2px solid #e8c66a",
    borderRadius: "12px",
    fontSize: "16px",
    fontWeight: "bold",
    textAlign: "center",
    zIndex: "999999",
    boxShadow: "0 8px 30px rgba(0,0,0,0.4)"
  });

  document.body.appendChild(message);

  setTimeout(() => message.remove(), 4000);
}
