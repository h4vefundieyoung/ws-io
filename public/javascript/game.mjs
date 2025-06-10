import { showMessageModal } from "./views/modal.mjs";
import { initRoomEventsHandler } from "./init-room-events-handler.mjs";
import { initGameEventsHandler } from "./init-game-events-handler.mjs";

const username = sessionStorage.getItem("username");

if (!username) {
    window.location.replace("/signin");
}

const socket = io("/game", { query: { username } });

socket.on("error", ({ type, message }) => {
    sessionStorage.removeItem("username");
    showMessageModal({ message, onClose: type === "user" ? () => window.location.replace("/signin") : undefined });
});

initRoomEventsHandler(socket);
initGameEventsHandler(socket);
