import { showMessageModal } from "./views/modal.mjs";
import { initRoomEventsHandler } from "./init-room-events-handler.mjs";
import { initGameEventsHandler } from "./init-game-events-handler.mjs";

const username = sessionStorage.getItem("username");

if (!username) {
    window.location.replace("/signin");
}

const socket = io("/game", { query: { username } });

socket.on("error", (error) => {
    const { type, message } = JSON.parse(error);

    showMessageModal({
        message,
        onClose:
            type === "user"
                ? () => {
                      sessionStorage.removeItem("username");
                      window.location.replace("/signin");
                  }
                : undefined
    });
});

initRoomEventsHandler(socket);
initGameEventsHandler(socket);
