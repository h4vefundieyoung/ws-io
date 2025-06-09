import { appendRoomElement, updateNumberOfUsersInRoom, removeRoomElement } from "./views/room.mjs";
import { showMessageModal } from "./views/modal.mjs";

const gamePage = document.getElementById("game-page");
const roomsPage = document.getElementById("rooms-page");
const quitBtn = document.getElementById("quit-room-btn");
const roomHeading = document.getElementById("room-name");

const toggleView = () => {
    gamePage.classList.toggle("display-none");
    roomsPage.classList.toggle("display-none");
};

const setRoomName = (name) => {
    roomHeading.textContent = name;
};

const initRoomEventsHandler = (socket) => {
    const updateRoomHandler = (name, numberOfUsers) => {
        updateNumberOfUsersInRoom({ name, numberOfUsers });
    };

    const leaveRoomHandler = async () => {
        socket.emit("leaveRoom");
        toggleView();
    };

    const joinRoomHandler = async ({ target }) => {
        try {
            const roomName = target.closest(".room").dataset.roomName;
            await socket.emit("joinRoom", roomName);
            toggleView();
            setRoomName(roomName);
        } catch (e) {
            showMessageModal({ message: JSON.stringify(e) });
        }
    };

    socket.on("avaibleRooms", (rooms) => {
        for (const room of rooms) {
            appendRoomElement({ name: room.roomName, numberOfUsers: room.playersInRoom, onJoin: joinRoomHandler });
        }
    });

    socket.on("roomOpened", (roomName, playersInRoom) => {
        appendRoomElement({ name: roomName, numberOfUsers: playersInRoom, onJoin: joinRoomHandler });
    });

    socket.on("roomClosed", (roomName) => {
        removeRoomElement(roomName);
    });

    socket.on("playerJoinedRoom", updateRoomHandler);
    socket.on("playerLeftRoom", updateRoomHandler);

    quitBtn.addEventListener("click", leaveRoomHandler);
};

export { initRoomEventsHandler, gamePage, roomsPage, toggleView, setRoomName };
