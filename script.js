let correctCount = 0;
let previousCount = 0;
let score = 0;
let currentQuestion = 0;
const totalQuestions = 10;

let timerInterval;
let countdownInterval;
let showTimeout;
let answerTimeout;
let nextQuestionTimeout;

let isAnswerTime = false;
let gameRunning = false;

let showTime = 1800;
let answerTime = 3000;
let currentDifficulty = "normal";

const countdownTime = 3;
const circleSize = 26;
const padding = 8;
const minDistance = 32;

function startSession() {
    clearAllTimers();

    currentDifficulty = document.getElementById("difficulty-select").value;
    applyDifficultySettings();

    score = 0;
    currentQuestion = 0;
    previousCount = 0;
    gameRunning = true;
    isAnswerTime = false;

    document.getElementById("home-screen").classList.add("hidden");
    document.getElementById("game-screen").classList.remove("hidden");

    document.getElementById("result").textContent = "";
    document.getElementById("answer").value = "";
    document.getElementById("after-game-menu").classList.add("hidden");

    updateScoreBoard();
    updateCurrentDifficultyBoard();
    showCountdownScreen();
}

function goHome() {
    clearAllTimers();

    gameRunning = false;
    isAnswerTime = false;

    document.getElementById("game-screen").classList.add("hidden");
    document.getElementById("home-screen").classList.remove("hidden");

    document.getElementById("answer-screen").classList.add("hidden");
    document.getElementById("game-area").classList.remove("hidden");
    document.getElementById("phase-message").textContent = "";
    document.getElementById("result").textContent = "";
    document.getElementById("timer-bar").style.width = "0%";
    document.getElementById("after-game-menu").classList.add("hidden");

    updateHomeClearStatus();
}

function applyDifficultySettings() {
    if (currentDifficulty === "easy") {
        showTime = 2200;
        answerTime = 4000;
    } else if (currentDifficulty === "hard") {
        showTime = 1300;
        answerTime = 2200;
    } else {
        showTime = 1800;
        answerTime = 3000;
    }
}

function showCountdownScreen() {
    const gameArea = document.getElementById("game-area");
    const answerScreen = document.getElementById("answer-screen");
    const phaseMessage = document.getElementById("phase-message");
    const timerBar = document.getElementById("timer-bar");

    answerScreen.classList.add("hidden");
    gameArea.classList.remove("hidden");

    phaseMessage.textContent = "";
    timerBar.style.width = "0%";
    timerBar.style.backgroundColor = "limegreen";

    let count = countdownTime;
    gameArea.innerHTML = `<div class="countdown-number">${count}</div>`;

    countdownInterval = setInterval(() => {
        count--;

        if (count > 0) {
            gameArea.innerHTML = `<div class="countdown-number">${count}</div>`;
        } else {
            clearInterval(countdownInterval);
            nextQuestion();
        }
    }, 1000);
}

function nextQuestion() {
    if (!gameRunning) return;

    if (currentQuestion >= totalQuestions) {
        finishGame();
        return;
    }

    clearAllTimers();

    currentQuestion++;
    isAnswerTime = false;

    const gameArea = document.getElementById("game-area");
    const answerScreen = document.getElementById("answer-screen");
    const result = document.getElementById("result");
    const answerInput = document.getElementById("answer");
    const phaseMessage = document.getElementById("phase-message");

    result.textContent = "";
    answerInput.value = "";

    answerScreen.classList.add("hidden");
    gameArea.classList.remove("hidden");

    phaseMessage.textContent = "丸を覚えて！";
    updateScoreBoard();

    showCircleQuestion();
}

function showCircleQuestion() {
    const gameArea = document.getElementById("game-area");
    gameArea.innerHTML = "";

    const maxCircles = getMaxCirclesByQuestion(currentQuestion);

    let minCircles = previousCount + 1;
    if (minCircles > maxCircles) {
        minCircles = maxCircles;
    }

    correctCount = randomInt(minCircles, maxCircles);

    const positions = generateNonOverlappingPositions(
        correctCount,
        gameArea.clientWidth,
        gameArea.clientHeight
    );

    for (let i = 0; i < positions.length; i++) {
        const circle = document.createElement("div");
        circle.classList.add("circle");
        circle.style.left = positions[i].x + "px";
        circle.style.top = positions[i].y + "px";
        gameArea.appendChild(circle);
    }

    correctCount = positions.length;
    previousCount = correctCount;

    startBar(showTime);

    showTimeout = setTimeout(() => {
        switchToAnswerPhase();
    }, showTime);
}

function getMaxCirclesByQuestion(questionNumber) {
    if (currentDifficulty === "easy") {
        if (questionNumber >= 1 && questionNumber <= 3) return 10;
        if (questionNumber >= 4 && questionNumber <= 6) return 16;
        if (questionNumber >= 7 && questionNumber <= 8) return 22;
        return 28;
    }

    if (currentDifficulty === "hard") {
        if (questionNumber >= 1 && questionNumber <= 3) return 18;
        if (questionNumber >= 4 && questionNumber <= 6) return 28;
        if (questionNumber >= 7 && questionNumber <= 8) return 38;
        return 48;
    }

    if (questionNumber >= 1 && questionNumber <= 3) return 15;
    if (questionNumber >= 4 && questionNumber <= 6) return 25;
    if (questionNumber >= 7 && questionNumber <= 8) return 35;
    return 45;
}

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateNonOverlappingPositions(count, areaWidth, areaHeight) {
    const positions = [];
    const maxAttemptsPerCircle = 500;

    for (let i = 0; i < count; i++) {
        let placed = false;

        for (let attempt = 0; attempt < maxAttemptsPerCircle; attempt++) {
            const x = Math.random() * (areaWidth - circleSize - padding * 2) + padding;
            const y = Math.random() * (areaHeight - circleSize - padding * 2) + padding;

            if (isFarEnough(x, y, positions)) {
                positions.push({ x, y });
                placed = true;
                break;
            }
        }

        if (!placed) {
            break;
        }
    }

    return positions;
}

function isFarEnough(x, y, positions) {
    for (let i = 0; i < positions.length; i++) {
        const dx = x - positions[i].x;
        const dy = y - positions[i].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < minDistance) {
            return false;
        }
    }
    return true;
}

function switchToAnswerPhase() {
    const gameArea = document.getElementById("game-area");
    const answerScreen = document.getElementById("answer-screen");
    const phaseMessage = document.getElementById("phase-message");

    gameArea.classList.add("hidden");
    answerScreen.classList.remove("hidden");

    phaseMessage.textContent = "答えて！";
    isAnswerTime = true;

    startBar(answerTime);

    answerTimeout = setTimeout(() => {
        if (!isAnswerTime) return;

        isAnswerTime = false;
        document.getElementById("result").textContent = "時間切れ！";
        document.getElementById("phase-message").textContent = "次の問題へ";

        nextQuestionTimeout = setTimeout(() => {
            nextQuestion();
        }, 900);
    }, answerTime);
}

function checkAnswer() {
    if (!isAnswerTime) return;

    const answerInput = document.getElementById("answer");
    const result = document.getElementById("result");
    const phaseMessage = document.getElementById("phase-message");

    const answer = Number(answerInput.value);

    clearTimeout(answerTimeout);
    clearInterval(timerInterval);

    isAnswerTime = false;

    if (answer === correctCount) {
        score++;
        result.textContent = "正解！";
    } else {
        result.textContent = `不正解！正解は ${correctCount}`;
    }

    updateScoreBoard();
    phaseMessage.textContent = "次の問題へ";

    nextQuestionTimeout = setTimeout(() => {
        nextQuestion();
    }, 900);
}

function pressNumber(num) {
    if (!isAnswerTime) return;

    const answerInput = document.getElementById("answer");
    if (answerInput.value.length < 2) {
        answerInput.value += num;
    }
}

function clearAnswer() {
    if (!isAnswerTime) return;
    document.getElementById("answer").value = "";
}

function startBar(duration) {
    const timerBar = document.getElementById("timer-bar");

    clearInterval(timerInterval);

    let timeLeft = duration;
    const intervalTime = 20;

    timerBar.style.width = "100%";
    timerBar.style.backgroundColor = "limegreen";

    timerInterval = setInterval(() => {
        timeLeft -= intervalTime;
        const percent = Math.max((timeLeft / duration) * 100, 0);

        timerBar.style.width = percent + "%";

        if (percent > 50) {
            timerBar.style.backgroundColor = "limegreen";
        } else if (percent > 20) {
            timerBar.style.backgroundColor = "gold";
        } else {
            timerBar.style.backgroundColor = "red";
        }

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerBar.style.width = "0%";
        }
    }, intervalTime);
}

function updateScoreBoard() {
    document.getElementById("score-board").textContent = `正解数: ${score} / ${currentQuestion}`;
    document.getElementById("question-board").textContent = `問題: ${currentQuestion} / ${totalQuestions}`;
}

function updateCurrentDifficultyBoard() {
    document.getElementById("current-difficulty-board").textContent =
        `難易度: ${currentDifficulty.toUpperCase()}`;
}

function getClearKey(difficulty) {
    return `circleGameCleared_${difficulty}`;
}

function isCleared(difficulty) {
    return localStorage.getItem(getClearKey(difficulty)) === "true";
}

function setCleared(difficulty) {
    localStorage.setItem(getClearKey(difficulty), "true");
}

function updateHomeClearStatus() {
    setClearStatusText("easy-clear-status", "EASY", isCleared("easy"));
    setClearStatusText("normal-clear-status", "NORMAL", isCleared("normal"));
    setClearStatusText("hard-clear-status", "HARD", isCleared("hard"));
}

function setClearStatusText(elementId, label, cleared) {
    const element = document.getElementById(elementId);

    if (cleared) {
        element.textContent = `✅ ${label}: クリア済み`;
        element.classList.add("cleared");
        element.classList.remove("not-cleared");
    } else {
        element.textContent = `⬜ ${label}: 未クリア`;
        element.classList.add("not-cleared");
        element.classList.remove("cleared");
    }
}

function finishGame() {
    clearAllTimers();

    gameRunning = false;
    isAnswerTime = false;

    const gameArea = document.getElementById("game-area");
    const answerScreen = document.getElementById("answer-screen");
    const phaseMessage = document.getElementById("phase-message");
    const result = document.getElementById("result");
    const timerBar = document.getElementById("timer-bar");

    answerScreen.classList.add("hidden");
    gameArea.classList.remove("hidden");

    gameArea.innerHTML = `<div class="countdown-number">終了</div>`;
    timerBar.style.width = "0%";

    if (score === totalQuestions) {
        setCleared(currentDifficulty);
        updateHomeClearStatus();

        phaseMessage.textContent = "クリア！";
        result.textContent = `${currentDifficulty.toUpperCase()} をクリアしました！`;
    } else {
        phaseMessage.textContent = "失敗";
        result.textContent = `正解数 ${score} / ${totalQuestions}。10問全問正解でクリアです。`;
    }

    document.getElementById("after-game-menu").classList.remove("hidden");
}

function clearAllTimers() {
    clearInterval(timerInterval);
    clearInterval(countdownInterval);
    clearTimeout(showTimeout);
    clearTimeout(answerTimeout);
    clearTimeout(nextQuestionTimeout);
}

updateHomeClearStatus();