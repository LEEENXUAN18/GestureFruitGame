

// Camera Section
const video = document.getElementById("video");

// Canvas (Fruit/Basket/Score)
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");
document.body.appendChild(canvas);

// Full Screen
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);



// Basket
let basketX = 300;

// Fruit System
const fruits = ["🍎", "🍌", "🍇", "🍓", "🍉"];
let currentFruit = "🍎";

let fruitX = Math.random() * window.innerWidth;
let fruitY = 0;




// Score
let score = 0;

// Hand tracking
let lastX = 0;

// Pause
let isPaused = false;



// Sounds
const catchSound = new Audio("catch.mp3");
const pauseSound = new Audio("pause.mp3");



// MediaPipe (Recognize your hand)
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



// Fist detection function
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




// Redraw the image for each frame
function onResults(results) {

    ctx.clearRect(0, 0, canvas.width, canvas.height);


    // background
    ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);



    // Gesture recognition
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {

        const landmarks = results.multiHandLandmarks[0];

        lastX = landmarks[8].x;


    // Stop (stone hand)
        if (isFist(landmarks)) {
            if (!isPaused) {
                isPaused = true;
                pauseSound.play();
            }
        } else {
            isPaused = false;
        }



    // Hand (21 points)
        drawConnectors(ctx, landmarks, HAND_CONNECTIONS, {
            color: "lime",
            lineWidth: 3
        });

        drawLandmarks(ctx, landmarks, {
            color: "red",
            lineWidth: 2
        });
    }


// Basket movement
    basketX += ((lastX * canvas.width - 40) - basketX) * 0.25;


// Fruit falling
    if (!isPaused) {
        fruitY += 3;
    }

// Basket
    ctx.font = "50px Arial";
    ctx.fillText("🧺", basketX, canvas.height - 60);

// Fruits
    ctx.font = "30px Arial";
    ctx.fillText(currentFruit, fruitX - 15, fruitY + 10);


// Collision detection
    if (
        fruitY > canvas.height - 80 &&
        fruitX > basketX &&
        fruitX < basketX + 100
    ) {
        score++;
        catchSound.play();
        resetFruit();
    }


// Drop
    if (fruitY > canvas.height) {
        resetFruit();
    }

// Score
    ctx.fillStyle = "white";
    ctx.font = "24px Arial";
    ctx.fillText("Score: " + score, 20, 40);

// Pause
    if (isPaused) {
        ctx.fillStyle = "red";
        ctx.font = "40px Arial";
        ctx.fillText("PAUSED ", canvas.width / 2 - 100, 100);
    }
}


// Reset and Random Fruits
function resetFruit() {
    fruitX = Math.random() * canvas.width;
    fruitY = 0;
    currentFruit = fruits[Math.floor(Math.random() * fruits.length)];
}