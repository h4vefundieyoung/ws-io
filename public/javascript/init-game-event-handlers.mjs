import { rdyBtn, quitBtn, toggleReadinessButtonState } from "./init-room-event-handlers.mjs";
import { createElement } from "./helpers/dom-helper.mjs";
import { setProgress } from "./views/user.mjs";
import { showResultsModal } from "./views/modal.mjs";

const preTimer = document.getElementById("timer");
const textContainer = document.getElementById("text-container");
const timer = document.getElementById("game-timer-seconds");
const timerContainer = document.getElementById("game-timer");

const toggleButtonsDisplayState = () => {
    toggleDisplay([quitBtn, rdyBtn]);
};

const toggleStartedGameDisplayState = () => {
    toggleDisplay([timerContainer, textContainer]);
};

const toggleDisplay = (elements) => {
    elements.forEach((el) => el.classList.toggle("display-none"));
};

const initGameEventHandlers = (socket) => {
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
        toggleButtonsDisplayState();
        toggleDisplay([preTimer]);
        const url = `./game/texts/${textId}`;
        const response = await fetch(url);
        const text = await response.text();

        pivot = 0;

        textElements = text.split("").map((char, index) => {
            const span = createElement({ tagName: "span" });
            span.textContent = char;
            return span;
        });

        textContainer.innerHTML = "";
        textContainer.append(...textElements);

        textElements[pivot].classList.toggle("current-char");

        window.addEventListener("keydown", keyDownEventHandler);
    };

    const timerStartHandler = () => {
        toggleStartedGameDisplayState();
        toggleDisplay([preTimer]);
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

    const gameEndHandler = (usersSortedArray) => {
        toggleButtonsDisplayState();
        toggleStartedGameDisplayState();
        toggleReadinessButtonState();

        showResultsModal({ usersSortedArray });

        window.removeEventListener("keydown", keyDownEventHandler);
    };

    socket.on("gameTimer", gameTimerHandler);
    socket.on("pregameTimer", pregameTimerHandler);
    socket.on("gameStarted", gameStartHandler);
    socket.on("timerStarted", timerStartHandler);
    socket.on("gameProgressUpdate", progressUpdateHandler);
    socket.on("gameEnd", gameEndHandler);
};

export { initGameEventHandlers, toggleDisplay };
