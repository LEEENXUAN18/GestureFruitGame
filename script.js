// Camera
const video = document.getElementById("video");

// Canvas
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");
document.body.appendChild(canvas);

// =======================
// 📱 Responsive Fix
// =======================
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

// =======================
// Game variables
// =======================

// Basket
let basketX = 0;

// Fruits
const fruits = ["🍎", "🍌", "🍇", "🍓", "🍉"];
let currentFruit = "🍎";

let fruitX = 0;
let fruitY = 0;

// Score
let score = 0;

// Hand
let lastX = 0;

// ⏸Pause
let isPaused = false;

// 🔊 Sounds
const catchSound = new Audio("catch.mp3");
const pauseSound = new Audio("pause.mp3");

// =======================
// MediaPipe
// =======================
const hands = new Hands({
    locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }
});

hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 0,
    minDetectionConfidence: 0.6,
    minTrackingConfidence: 0.6
});

hands.onResults(onResults);

// Camera
const camera = new Camera(video, {
    onFrame: async () => {
        await hands.send({ image: video });
    },
    width: 640,
    height: 480
});

camera.start();

// =======================
// Fist detection
// =======================
function isFist(landmarks) {
    const tips = [8, 12, 16, 20];
    let closed = 0;

    for (let i of tips) {
        if (landmarks[i].y > landmarks[i - 2].y) {
            closed++;
        }
    }

    return closed >= 4;
}

// =======================
// Main loop
// =======================
function onResults(results) {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 📷 background
    ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

    // =======================
    // Hand tracking
    // =======================
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {

        const landmarks = results.multiHandLandmarks[0];

        lastX = landmarks[8].x;

        // ✊ pause
        if (isFist(landmarks)) {
            if (!isPaused) {
                isPaused = true;
                pauseSound.play();
            }
        } else {
            isPaused = false;
        }

        // draw hand
        drawConnectors(ctx, landmarks, HAND_CONNECTIONS, {
            color: "lime",
            lineWidth: 3
        });

        drawLandmarks(ctx, landmarks, {
            color: "red",
            lineWidth: 2
        });
    }

    // =======================
    // Responsive basket fix
    // =======================
    const basketWidth = 100;
    basketX += ((lastX * canvas.width) - basketWidth / 2 - basketX) * 0.25;

    // keep inside screen
    basketX = Math.max(0, Math.min(canvas.width - basketWidth, basketX));

    // =======================
    // Fruit falling
    // =======================
    if (!isPaused) {
        fruitY += 3;
    }


    // =======================
    // Draw
    // =======================

    // basket (bigger on mobile)
    const basketSize = canvas.width < 768 ? 60 : 50;

    ctx.font = `${basketSize}px Arial`;
    ctx.fillText("🧺", basketX, canvas.height - 60);

    // Fruit
    const fruitSize = canvas.width < 768 ? 40 : 30;

    ctx.font = `${fruitSize}px Arial`;
    ctx.fillText(currentFruit, fruitX, fruitY);

    // =======================
    // Collision
    // =======================
    if (
        fruitY > canvas.height - 100 &&
        fruitX > basketX &&
        fruitX < basketX + basketWidth
    ) {
        score++;
        catchSound.play();
        resetFruit();
    }

    // miss
    if (fruitY > canvas.height) {
        resetFruit();
    }

    // =======================
    // Score UI
    // =======================
    ctx.fillStyle = "white";
    ctx.font = canvas.width < 768 ? "28px Arial" : "24px Arial";
    ctx.fillText("Score: " + score, 20, 40);

    // =======================
    // Pause UI
    // =======================
    if (isPaused) {
        ctx.fillStyle = "red";
        ctx.font = canvas.width < 768 ? "50px Arial" : "40px Arial";
        ctx.fillText("PAUSED ✊", canvas.width / 2 - 120, 100);
    }
}

// =======================
// Reset fruit
// =======================
function resetFruit() {
    fruitX = Math.random() * canvas.width;
    fruitY = 0;

    currentFruit = fruits[Math.floor(Math.random() * fruits.length)];
}