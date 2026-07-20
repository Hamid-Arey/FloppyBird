/* =========================================================
   FLAPPY BIRD - Written to be easy to teach step by step!
   
   Big Idea: A game is just a loop that:
     1. Moves things (the bird falls, the pipes move left)
     2. Checks for crashes (did the bird hit something?)
     3. Draws everything on the screen
   ...and it repeats this super fast, about 60 times a second!
   ========================================================= */

// STEP 2: Grab the canvas - this is our drawing paper
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d"); // "ctx" is our paintbrush

// STEP 3: Set up the bird's starting information
let bird = {
  x: 80, // how far from the left
  y: 250, // how far from the top
  size: 20, // how big the bird circle is
  velocity: 0, // how fast it's currently moving up/down
  gravity: 0.5, // how quickly it speeds up falling
  flapPower: -8, // how much it jumps up when you flap
};

// STEP 4: Set up the pipes (the obstacles)
let pipes = [];
let pipeWidth = 60;
let pipeGap = 150; // the gap the bird flies through
let pipeSpeed = 2.5; // how fast pipes move toward the bird

// STEP 5: Keep track of score and game state
let score = 0;
let gameOver = false;
let gameStarted = false;
let frameCount = 0;

// STEP 6: This function draws the bird as a simple yellow circle
function drawBird() {
  ctx.fillStyle = "#FFD500"; // yellow
  ctx.beginPath();
  ctx.arc(bird.x, bird.y, bird.size, 0, Math.PI * 2);
  ctx.fill();

  // little eye so it looks cute
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.arc(bird.x + 7, bird.y - 5, 3, 0, Math.PI * 2);
  ctx.fill();

  // little beak
  ctx.fillStyle = "orange";
  ctx.beginPath();
  ctx.moveTo(bird.x + bird.size, bird.y);
  ctx.lineTo(bird.x + bird.size + 10, bird.y - 3);
  ctx.lineTo(bird.x + bird.size + 10, bird.y + 3);
  ctx.fill();
}

// STEP 7: This function draws all the pipes (top and bottom)
function drawPipes() {
  ctx.fillStyle = "#2ecc71"; // green
  pipes.forEach((pipe) => {
    // top pipe
    ctx.fillRect(pipe.x, 0, pipeWidth, pipe.topHeight);
    // bottom pipe
    ctx.fillRect(
      pipe.x,
      pipe.topHeight + pipeGap,
      pipeWidth,
      canvas.height - pipe.topHeight - pipeGap,
    );
  });
}

// STEP 8: This function creates a brand new pipe with a random gap position
function createPipe() {
  // pick a random height for the top pipe
  let topHeight = Math.random() * (canvas.height - pipeGap - 100) + 50;
  pipes.push({
    x: canvas.width,
    topHeight: topHeight,
    scored: false, // did we already count this pipe for score?
  });
}

// STEP 9: This function moves the bird and applies gravity
function updateBird() {
  bird.velocity += bird.gravity; // gravity pulls the bird down more each frame
  bird.y += bird.velocity;

  // don't let the bird fly above the screen
  if (bird.y - bird.size < 0) {
    bird.y = bird.size;
    bird.velocity = 0;
  }

  // if bird hits the ground, game over
  if (bird.y + bird.size > canvas.height) {
    bird.y = canvas.height - bird.size;
    gameOver = true;
  }
}

// STEP 10: This function moves the pipes and checks scoring/crashes
function updatePipes() {
  // move every pipe to the left
  pipes.forEach((pipe) => {
    pipe.x -= pipeSpeed;

    // did the bird pass the pipe? if so, add a point!
    if (!pipe.scored && pipe.x + pipeWidth < bird.x) {
      score++;
      pipe.scored = true;
    }

    // CRASH CHECK: is the bird inside the pipe's x range?
    let birdInPipeX =
      bird.x + bird.size > pipe.x && bird.x - bird.size < pipe.x + pipeWidth;

    // CRASH CHECK: is the bird NOT inside the safe gap?
    let birdInGapY =
      bird.y - bird.size > pipe.topHeight &&
      bird.y + bird.size < pipe.topHeight + pipeGap;

    if (birdInPipeX && !birdInGapY) {
      gameOver = true;
    }
  });

  // remove pipes that have moved off the left side of the screen
  pipes = pipes.filter((pipe) => pipe.x + pipeWidth > 0);

  // create a new pipe every 90 frames (about every 1.5 seconds)
  if (frameCount % 90 === 0) {
    createPipe();
  }
}

// STEP 11: This function draws the score on the screen
function drawScore() {
  ctx.fillStyle = "white";
  ctx.strokeStyle = "black";
  ctx.lineWidth = 3;
  ctx.font = "32px Arial";
  ctx.textAlign = "center";
  ctx.strokeText(score, canvas.width / 2, 50);
  ctx.fillText(score, canvas.width / 2, 50);
}

// STEP 12: This function shows messages like "Get Ready!" or "Game Over!"
function drawMessage(text, subtext) {
  ctx.fillStyle = "white";
  ctx.strokeStyle = "black";
  ctx.lineWidth = 3;
  ctx.font = "28px Arial";
  ctx.textAlign = "center";
  ctx.strokeText(text, canvas.width / 2, canvas.height / 2 - 20);
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 - 20);

  ctx.font = "16px Arial";
  ctx.strokeText(subtext, canvas.width / 2, canvas.height / 2 + 15);
  ctx.fillText(subtext, canvas.width / 2, canvas.height / 2 + 15);
}

// STEP 13: This is the MAIN GAME LOOP - it runs over and over automatically
function gameLoop() {
  // clear the whole screen so we can redraw everything fresh
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!gameStarted) {
    // waiting screen before the game begins
    drawBird();
    drawMessage("Flappy Bird!", "Press SPACE or Click to Start");
  } else if (!gameOver) {
    // normal gameplay
    frameCount++;
    updateBird();
    updatePipes();
    drawPipes();
    drawBird();
    drawScore();
  } else {
    // game over screen
    drawPipes();
    drawBird();
    drawScore();
    drawMessage("Game Over!", "Press SPACE or Click to Restart");
  }

  // ask the browser to run gameLoop() again on the next animation frame
  requestAnimationFrame(gameLoop);
}

// STEP 14: This function resets everything back to the start
function resetGame() {
  bird.y = 250;
  bird.velocity = 0;
  pipes = [];
  score = 0;
  gameOver = false;
  frameCount = 0;
}

// STEP 15: This function handles a "flap" - triggered by key press or click
function flap() {
  if (!gameStarted) {
    gameStarted = true;
  }
  if (gameOver) {
    resetGame();
    gameStarted = true;
    return;
  }
  bird.velocity = bird.flapPower;
}

// STEP 16: Listen for the player's input (keyboard and mouse/touch)
document.addEventListener("keydown", function (e) {
  if (e.code === "Space") {
    e.preventDefault();
    flap();
  }
});

canvas.addEventListener("mousedown", flap);
canvas.addEventListener("touchstart", function (e) {
  e.preventDefault();
  flap();
});

// STEP 17: Start the game loop for the very first time!
gameLoop();
