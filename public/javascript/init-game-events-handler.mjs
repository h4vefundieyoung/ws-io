import { rdyBtn, quitBtn } from "./init-room-events-handler.mjs";
import { createElement } from "./helpers/dom-helper.mjs";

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
    const onGameStart = async (textId) => {
        toggleGameDisplayState();
        const url = `./game/texts/${textId}`;
        const response = await fetch(url);
        const text = await response.text();
        const gameCharacters = text.split("").map((char, index) => {
            const span = createElement({ tagName: "span", attributes: { "data-index": index } });
            span.textContent = char;
            return span;
        });
        textContainer.innerHTML = "";
        textContainer.append(...gameCharacters);
    };

    const onTimerStart = () => {
        preTimer.classList.toggle("display-none");
        timerContainer.classList.toggle("display-none");
        textContainer.classList.toggle("display-none");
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
