import { rdyBtn, quitBtn } from "./init-room-events-handler.mjs";

const preTimer = document.getElementById("timer");
const textContainer = document.getElementById("text-container");
const timer = document.getElementById("game-timer-seconds");
const timerContainer = document.getElementById("game-timer");

const toggleGameDisplayState = () => {
    rdyBtn.classList.toggle("display-none");
    quitBtn.classList.toggle("display-none");
    preTimer.classList.toggle("display-none");
};

const initGameEventsHandler = (socket) => {
    const onGameStart = () => {
        toggleGameDisplayState();
    };

    const onTimerStart = () => {
        preTimer.classList.toggle("display-none");
        timerContainer.classList.toggle("display-none");
    };

    const pregameTimerHandler = (currentTime) => {
        preTimer.textContent = currentTime;
    };

    const gameTimerHandler = (currentTime) => {
        timer.textContent = currentTime;
    };

    socket.on("gameTimer", gameTimerHandler);
    socket.on("pregameTimer", pregameTimerHandler);
    socket.on("gameStarted", onGameStart);
    socket.on("timerStarted", onTimerStart);
};

export { initGameEventsHandler };
