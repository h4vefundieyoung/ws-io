import { rdyBtn, quitBtn } from "./init-room-events-handler.mjs";
import { createElement } from "./helpers/dom-helper.mjs";
import { setProgress } from "./views/user.mjs";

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
    let textElements;
    let pivot;

    const keyDownEventHandler = ({ key }) => {
        if (pivot === textElements.length) {
            return;
        }

        const element = textElements[pivot];
        if (key === element.textContent) {
            element.classList.toggle("current-char");
            element.classList.toggle("char-typed");

            if (textElements[++pivot]) {
                textElements[pivot].classList.toggle("current-char");
            }

            socket.emit("updateProgress", key);
        }
    };

    const gameStartHandler = async (textId) => {
        toggleGameDisplayState();
        const url = `./game/texts/${textId}`;
        const response = await fetch(url);
        const text = await response.text();

        pivot = 0;

        textElements = text.split("").map((char, index) => {
            const span = createElement({ tagName: "span", attributes: { "data-index": index } });
            span.textContent = char;
            return span;
        });

        textContainer.innerHTML = "";
        textContainer.append(...textElements);
        console.log(textElements);
        textElements[pivot].classList.toggle("current-char");

        window.addEventListener("keydown", keyDownEventHandler);
    };

    const timerStartHandler = () => {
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

    const progressUpdateHandler = (progress, username) => {
        setProgress({ username, progress });
    };

    socket.on("gameTimer", gameTimerHandler);
    socket.on("pregameTimer", pregameTimerHandler);
    socket.on("gameStarted", gameStartHandler);
    socket.on("timerStarted", timerStartHandler);
    socket.on("gameProgressUpdate", progressUpdateHandler);
};

export { initGameEventsHandler };
