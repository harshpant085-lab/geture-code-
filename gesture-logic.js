const videoElement = document.getElementById('input_video');
const canvasElement = document.getElementById('output_canvas');
const canvasCtx = canvasElement.getContext('2d');
const gestureStatus = document.getElementById('current-gesture').querySelector('.text');
const gestureIcon = document.getElementById('current-gesture').querySelector('.icon');
const confidenceBar = document.getElementById('confidence-bar');

// Gesture State to prevent spamming
let lastGesture = null;
let gestureHoldTime = 0;
const GESTURE_HOLD_THRESHOLD = 20; // Frames to hold before triggering
let cooldown = 0;

function onResults(results) {
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];

        // Draw skeleton
        drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, { color: '#cba6f7', lineWidth: 2 });
        drawLandmarks(canvasCtx, landmarks, { color: '#f38ba8', lineWidth: 1 });

        // -----------------------------
        // Gesture Recognition Geometry
        // -----------------------------
        const fingers = {
            thumb: false,
            index: false,
            middle: false,
            ring: false,
            pinky: false
        };

        // Helper: Check if point A is above point B (y is smaller is higher)
        // Adjust for thumb (x-axis comparison depending on hand is tricky, simplified here)

        // Pseudo-logic for extension:
        // Tip (4,8,12,16,20) vs PIP (2,6,10,14,18) or MCP (1,5,9,13,17)

        // Thumb: Check x distance relative to wrist vs MCP (Simplified: Check if tip is far from index base)
        // Actually, easier checks:

        // Index
        fingers.index = landmarks[8].y < landmarks[6].y;
        // Middle
        fingers.middle = landmarks[12].y < landmarks[10].y;
        // Ring
        fingers.ring = landmarks[16].y < landmarks[14].y;
        // Pinky
        fingers.pinky = landmarks[20].y < landmarks[18].y;
        // Thumb (Tricky, checking if tip is to the side of knuckle)
        // Assuming right hand for simplicity often works, but let's just check distance from pinky base
        fingers.thumb = Math.abs(landmarks[4].x - landmarks[17].x) > 0.2; // Wide stance = extended

        // Classify
        let currentGesture = "Unknown";
        let icon = "✋";

        // 1. FIST (All closed)
        if (!fingers.index && !fingers.middle && !fingers.ring && !fingers.pinky) {
            currentGesture = "Fist";
            icon = "✊";
        }
        // 2. OPEN PALM (All open)
        else if (fingers.index && fingers.middle && fingers.ring && fingers.pinky && fingers.thumb) {
            currentGesture = "Palm";
            icon = "👋";
        }
        // 3. VICTORY (Index + Middle)
        else if (fingers.index && fingers.middle && !fingers.ring && !fingers.pinky) {
            currentGesture = "Victory";
            icon = "✌️";
        }
        // 4. INDEX UP (Index only)
        else if (fingers.index && !fingers.middle && !fingers.ring && !fingers.pinky) {
            currentGesture = "Index";
            icon = "☝️";
        }
        // 5. THUMB UP (Thumb only, usually others closed or curled)
        else if (fingers.thumb && !fingers.index && !fingers.middle && !fingers.ring && !fingers.pinky) {
            currentGesture = "Thumb";
            icon = "👍";
        }

        updateStatus(currentGesture, icon);
        handleTrigger(currentGesture);

    } else {
        updateStatus("No Hand", "👻");
    }

    canvasCtx.restore();
}

function updateStatus(name, icon) {
    gestureStatus.innerText = name;
    gestureIcon.innerText = icon;

    // Fake confidence vis
    if (name !== "No Hand" && name !== "Unknown") {
        confidenceBar.style.width = "90%";
        confidenceBar.style.backgroundColor = getComputedStyle(document.documentElement).getPropertyValue('--success');
    } else {
        confidenceBar.style.width = "10%";
        confidenceBar.style.backgroundColor = "#333";
    }
}

function handleTrigger(gesture) {
    if (cooldown > 0) {
        cooldown--;
        return;
    }

    if (gesture === lastGesture && gesture !== "Unknown" && gesture !== "No Hand") {
        gestureHoldTime++;
        if (gestureHoldTime > GESTURE_HOLD_THRESHOLD) {
            // FIRE ACTION
            executeAction(gesture);
            cooldown = 30; // 1 second cooldown (approx)
            gestureHoldTime = 0;

            // Visual feedback flash
            document.querySelector('.gesture-card').classList.add('active');
            setTimeout(() => document.querySelector('.gesture-card').classList.remove('active'), 200);
        }
    } else {
        gestureHoldTime = 0;
    }
    lastGesture = gesture;
}

function executeAction(gesture) {
    console.log("Executing:", gesture);

    switch (gesture) {
        case "Victory":
            window.EditorAPI.insertCode("const variable = 0;");
            break;
        case "Thumb":
            window.EditorAPI.insertCode("console.log('Debug');");
            break;
        case "Index":
            window.EditorAPI.insertCode("function myFunction() {\n    \n}");
            break;
        case "Fist":
            window.EditorAPI.backspace();
            break;
        case "Palm":
            window.EditorAPI.enter();
            break;
    }
}

// ----------------------------------------
// Camera & MediaPipe Initialization
// ----------------------------------------
const hands = new Hands({
    locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }
});

hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
});

hands.onResults(onResults);

// Manual Camera Start (Robust)
async function startCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 320, height: 240, facingMode: "user" }
        });
        videoElement.srcObject = stream;
        videoElement.onloadedmetadata = () => {
            videoElement.play();
            const camera = new Camera(videoElement, {
                onFrame: async () => {
                    await hands.send({ image: videoElement });
                },
                width: 320,
                height: 240
            });
            camera.start();
        };
    } catch (e) {
        alert("Camera failed: " + e.message);
    }
}

startCamera();
