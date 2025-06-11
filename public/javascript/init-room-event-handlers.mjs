import { appendRoomElement, updateNumberOfUsersInRoom, removeRoomElement } from "./views/room.mjs";
import { showMessageModal, showInputModal } from "./views/modal.mjs";
import { appendUserElement, changeReadyStatus, removeUserElement } from "./views/user.mjs";
import { toggleDisplay } from "./init-game-event-handlers.mjs";

const gamePage = document.getElementById("game-page");
const roomsPage = document.getElementById("rooms-page");
const quitBtn = document.getElementById("quit-room-btn");
const rdyBtn = document.getElementById("ready-btn");
const roomHeading = document.getElementById("room-name");
const userWrapper = document.getElementById("users-wrapper");
const addRoomBtn = document.getElementById("add-room-btn");

const toggleView = () => {
    toggleDisplay([gamePage, roomsPage]);
};

const setRoomName = (name) => {
    roomHeading.textContent = name;
};

const isCurrentUser = (username) => {
    return username === sessionStorage.getItem("username");
};

const toggleReadinessButtonState = () => (rdyBtn.textContent = rdyBtn.textContent === "READY" ? "NOT READY" : "READY");

let currentRoom;

const initButtonHandlers = (socket) => {
    const createRoomButtonHandler = () => {
        showInputModal({
            title: "Enter room name",
            onSubmit: async (value) => {
                try {
                    await socket.emitWithAck("createRoom", value);
                    toggleView();
                    setRoomName(value);
                    currentRoom = value;
                } catch (e) {
                    showMessageModal({ message: JSON.stringify(e) });
                }
            }
        });
    };

    const leaveRoomButtonHandler = async () => {
        socket.emit("leaveRoom");
        currentRoom = null;
        toggleView();
        userWrapper.innerHTML = "";

        if (rdyBtn.textContent === "NOT READY") {
            toggleReadinessButtonState();
        }
    };

    const toggleReadinessHandler = () => {
        socket.emit("toggleReadiness");
        toggleReadinessButtonState();
    };

    addRoomBtn.addEventListener("click", createRoomButtonHandler);
    quitBtn.addEventListener("click", leaveRoomButtonHandler);
    rdyBtn.addEventListener("click", toggleReadinessHandler);
};

const initRoomEventHandlers = (socket) => {
    const joinRoomButtonHandler = async ({ target }) => {
        try {
            const roomName = target.closest(".room").dataset.roomName;
            await socket.emit("joinRoom", roomName);
            toggleView();
            setRoomName(roomName);
            currentRoom = roomName;
        } catch (e) {
            showMessageModal({ message: JSON.stringify(e) });
        }
    };

    const onCurrentRoomData = (roomdata) => {
        roomdata.players.forEach(({ playerStatus, playerName }) =>
            appendUserElement({
                username: playerName,
                ready: playerStatus,
                isCurrentUser: isCurrentUser(playerName)
            })
        );
    };

    const onPlayerleft = (roomName, numberOfUsers, username) => {
        if (roomName === currentRoom) {
            removeUserElement(username);
        }

        updateNumberOfUsersInRoom({ name: roomName, numberOfUsers });
    };

    const onPlayerJoin = (roomName, numberOfUsers, username) => {
        if (roomName === currentRoom) {
            appendUserElement({ username, ready: false, isCurrentUser: isCurrentUser(username) });
        }

        updateNumberOfUsersInRoom({ name: roomName, numberOfUsers });
    };

    const onAvaibleRooms = (rooms) => {
        for (const room of rooms) {
            appendRoomElement({
                name: room.roomName,
                numberOfUsers: room.playersInRoom,
                onJoin: joinRoomButtonHandler
            });
        }
    };

    const onRoomOpened = (roomName, playersInRoom) => {
        appendRoomElement({ name: roomName, numberOfUsers: playersInRoom, onJoin: joinRoomButtonHandler });
    };

    const onReadinessUpdate = (username, ready) => {
        changeReadyStatus({ username, ready });
    };

    socket.on("avaibleRooms", onAvaibleRooms);
    socket.on("roomOpened", onRoomOpened);
    socket.on("roomClosed", removeRoomElement);
    socket.on("playerJoinedRoom", onPlayerJoin);
    socket.on("playerLeftRoom", onPlayerleft);
    socket.on("currentRoomData", onCurrentRoomData);
    socket.on("readinessUpdate", onReadinessUpdate);

    initButtonHandlers(socket);
};

export {
    initRoomEventHandlers,
    gamePage,
    roomsPage,
    toggleView,
    setRoomName,
    toggleReadinessButtonState,
    quitBtn,
    rdyBtn
};
