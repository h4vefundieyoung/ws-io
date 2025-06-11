import { showMessageModal } from "./views/modal.mjs";
import { initRoomEventHandlers } from "./init-room-event-handlers.mjs";
import { initGameEventHandlers } from "./init-game-event-handlers.mjs";

const username = sessionStorage.getItem("username");

if (!username) {
    window.location.replace("/signin");
}

const socket = io("/game", { query: { username } });

const userErrorHandler = () => {
    sessionStorage.removeItem("username");
    window.location.replace("/signin");
};

const errorHandler = () => {
    console.log("error");
};

socket.on("error", (error) => {
    const { type, message } = JSON.parse(error);

    showMessageModal({
        message,
        onClose: type === "user" ? userErrorHandler : errorHandler
    });
});

initRoomEventHandlers(socket);
initGameEventHandlers(socket);
