import { showMessageModal, showInputModal } from "./views/modal.mjs";
import { initRoomEventsHandler, toggleView, setRoomName } from "./init-room-events-handler.mjs";

const username = sessionStorage.getItem("username");

if (!username) {
    window.location.replace("/signin");
}

const socket = io("/game", { query: { username } });

const addRoomBtn = document.getElementById("add-room-btn");

socket.on("error", ({ type, message }) => {
    sessionStorage.removeItem("username");
    showMessageModal({ message, onClose: type === "user" ? () => window.location.replace("/signin") : null });
});

addRoomBtn?.addEventListener("click", () => {
    showInputModal({
        title: "Enter room name",
        onSubmit: async (value) => {
            try {
                await socket.emitWithAck("createRoom", value);
                toggleView();
                setRoomName(value);
            } catch (e) {
                showMessageModal({ message: JSON.stringify(e) });
            }
        }
    });
});

initRoomEventsHandler(socket);
