const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Paddle
const paddleHeight = 10;
let paddleWidth = 75;
let paddleX = (canvas.width - paddleWidth) / 2;

// Ball
const ballRadius = 10;
let x = canvas.width / 2;
let y = canvas.height - 30;
let dx = 2;
let dy = -2;

// Score
let score = 0;

// Lives
let lives = 3;
let level = 0;

const levels = [
    [ // Level 1
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
    ],
    [ // Level 2
        [0, 1, 0, 1, 0],
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
        [0, 1, 0, 1, 0],
    ],
    [ // Level 3
        [1, 1, 1, 1, 1],
        [1, 0, 0, 0, 1],
        [1, 1, 1, 1, 1],
        [0, 0, 1, 0, 0],
    ]
];

// Power-ups
const powerUpRadius = 5;
const powerUpSpeed = 2;
const powerUps = []; // This will hold all active power-up objects
let widerPaddleActive = false;

// Sound Effects
const bounceSound = new Audio("https://cdn.jsdelivr.net/gh/jules-dot-ai/sounds/sfx_zap.mp3");
const breakSound = new Audio("https://cdn.jsdelivr.net/gh/jules-dot-ai/sounds/sfx_damage.mp3");
const powerUpSound = new Audio("https://cdn.jsdelivr.net/gh/jules-dot-ai/sounds/sfx_powerup.mp3");
const lifeLostSound = new Audio("https://cdn.jsdelivr.net/gh/jules-dot-ai/sounds/sfx_lose.mp3");


function activateWiderPaddle() {
    if (!widerPaddleActive) {
        widerPaddleActive = true;
        paddleWidth *= 1.5; // Make paddle 50% wider
        setTimeout(() => {
            paddleWidth /= 1.5; // Reset paddle width
            widerPaddleActive = false;
        }, 10000); // Effect lasts 10 seconds
    }
}

// Bricks
const brickWidth = 75;
const brickHeight = 20;
const brickPadding = 10;
const brickOffsetTop = 30;
const brickOffsetLeft = 30;
const bricks = [];

function buildBricks() {
    const currentLevelLayout = levels[level];
    const brickRowCount = currentLevelLayout.length;
    const brickColumnCount = currentLevelLayout[0].length;
    bricks.length = 0; // Clear existing bricks array

    for (let c = 0; c < brickColumnCount; c++) {
        bricks[c] = [];
        for (let r = 0; r < brickRowCount; r++) {
            const brickStatus = currentLevelLayout[r][c];
            bricks[c][r] = { x: 0, y: 0, status: brickStatus };
        }
    }
}

function drawPowerUps() {
    ctx.fillStyle = "#FFD700"; // Gold color for power-ups
    for (let i = 0; i < powerUps.length; i++) {
        const pu = powerUps[i];
        if (pu.status === 1) {
            ctx.beginPath();
            ctx.arc(pu.x, pu.y, powerUpRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.closePath();
        }
    }
}

function moveAndCollidePowerUps() {
    for (let i = 0; i < powerUps.length; i++) {
        const pu = powerUps[i];
        if (pu.status === 1) {
            pu.y += powerUpSpeed;

            // Check for collision with the paddle
            if (pu.x > paddleX && pu.x < paddleX + paddleWidth && pu.y + powerUpRadius > canvas.height - paddleHeight && pu.y < canvas.height) {
                pu.status = 0; // Deactivate the power-up after it's caught
                powerUpSound.play();
                if (pu.type === 'widerPaddle') {
                    activateWiderPaddle();
                }
            }

            // Deactivate power-up if it goes off the bottom of the screen
            if (pu.y > canvas.height) {
                pu.status = 0;
            }
        }
    }
}

function totalBricksInLevel() {
    let brickCount = 0;
    const currentLevelLayout = levels[level];
    for (let r = 0; r < currentLevelLayout.length; r++) {
        for (let c = 0; c < currentLevelLayout[0].length; c++) {
            if (currentLevelLayout[r][c] === 1) {
                brickCount++;
            }
        }
    }
    return brickCount;
}

function collisionDetection() {
    const brickColumnCount = levels[level][0].length;
    const brickRowCount = levels[level].length;
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            const b = bricks[c][r];
            if (b.status === 1) {
                if (x > b.x && x < b.x + brickWidth && y > b.y && y < b.y + brickHeight) {
                    dy = -dy;
                    b.status = 0;
                    breakSound.play();
                    score++;

                    // Add a chance to spawn a power-up
                    if (Math.random() < 0.2) { // 20% chance
                        powerUps.push({
                            x: b.x + brickWidth / 2,
                            y: b.y,
                            type: 'widerPaddle', // For now, only one type
                            status: 1
                        });
                    }

                    if (score === totalBricksInLevel()) {
                        level++;
                        if (level >= levels.length) {
                            alert("YOU WIN, CONGRATULATIONS!");
                            document.location.reload();
                        } else {
                            alert("LEVEL " + (level + 1));
                            score = 0;
                            buildBricks();
                            x = canvas.width / 2;
                            y = canvas.height - 30;
                            dx = 2;
                            dy = -2;
                            paddleX = (canvas.width - paddleWidth) / 2;
                        }
                    }
                }
            }
        }
    }
}

function drawBricks() {
    const brickColumnCount = levels[level][0].length;
    const brickRowCount = levels[level].length;
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            if (bricks[c][r].status === 1) {
                const brickX = (c * (brickWidth + brickPadding)) + brickOffsetLeft;
                const brickY = (r * (brickHeight + brickPadding)) + brickOffsetTop;
                bricks[c][r].x = brickX;
                bricks[c][r].y = brickY;
                ctx.beginPath();
                ctx.rect(brickX, brickY, brickWidth, brickHeight);
                ctx.fillStyle = "#0095DD";
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

function drawLevel() {
    ctx.font = "16px Arial";
    ctx.fillStyle = "#0095DD";
    ctx.fillText("Level: " + (level + 1), canvas.width / 2 - 30, 20);
}

function drawScore() {
    ctx.font = "16px Arial";
    ctx.fillStyle = "#0095DD";
    ctx.fillText("Score: " + score, 8, 20);
}

function drawLives() {
    ctx.font = "16px Arial";
    ctx.fillStyle = "#0095DD";
    ctx.fillText("Lives: " + lives, canvas.width - 65, 20);
}

function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#0095DD";
    ctx.fill();
    ctx.closePath();
}

function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight);
    ctx.fillStyle = "#0095DD";
    ctx.fill();
    ctx.closePath();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBricks();
    drawBall();
    drawPaddle();
    drawPowerUps();
    drawScore();
    drawLives();
    drawLevel();
    collisionDetection();
    moveAndCollidePowerUps();

    if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
        dx = -dx;
        bounceSound.play();
    }
    if (y + dy < ballRadius) {
        dy = -dy;
        bounceSound.play();
    } else if (y + dy > canvas.height - ballRadius) {
        if (x > paddleX && x < paddleX + paddleWidth) {
            dy = -dy;
            bounceSound.play();
        } else {
            lives--;
            lifeLostSound.play();
            if (!lives) {
                alert("GAME OVER");
                document.location.reload();
            } else {
                x = canvas.width / 2;
                y = canvas.height - 30;
                dx = 2;
                dy = -2;
                paddleX = (canvas.width - paddleWidth) / 2;
            }
        }
    }

    x += dx;
    y += dy;
}

document.addEventListener("mousemove", mouseMoveHandler, false);

function mouseMoveHandler(e) {
    const relativeX = e.clientX - canvas.offsetLeft;
    if (relativeX > 0 && relativeX < canvas.width) {
        paddleX = relativeX - paddleWidth / 2;
    }
}

buildBricks();
setInterval(draw, 10);
