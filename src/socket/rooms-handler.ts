import { Game } from "../modules/game.js";
import { roomsService } from "../services/index.js";
import { type GameNamespace, type GameSocket } from "../types/index.js";
import { MAXIMUM_USERS_FOR_ONE_ROOM } from "./config.js";

const initRoomsHandler = (socket: GameSocket, namespace: GameNamespace): void => {
    const rooms = [...roomsService.getRooms()]
        .filter(([_, room]) => !room.gameStarted && room.players.length < MAXIMUM_USERS_FOR_ONE_ROOM)
        .map(([_, room]) => ({ playersInRoom: room.players.length, roomName: room.name }));

    const joinRoom = async (roomName: string): Promise<void> => {
        roomsService.joinRoom(roomName, socket.data.username);
        await socket.join(roomName);
        socket.data.currentRoom = roomName;
    };

    const createRoomHandler = async (roomName: string, acknowledgement?: () => void): Promise<void> => {
        try {
            const roomGame = new Game(namespace, roomName);

            roomsService.createRoom(roomName, roomGame);
            await joinRoom(roomName);

            const room = roomsService.getRoom(roomName);

            if (room) {
                const { game, ...roomData } = room;
                namespace.emit("roomOpened", roomName, room.players.length);
                socket.emit("currentRoomData", roomData);

                if (acknowledgement) {
                    acknowledgement();
                }
            }
        } catch (error) {
            if (error instanceof Error) {
                socket.emit("error", JSON.stringify(error));
            }
        }
    };

    const joinRoomHandler = async (roomName: string, acknowledgement?: () => void): Promise<void> => {
        try {
            await joinRoom(roomName);
            const room = roomsService.getRoom(roomName);

            if (room) {
                const { game, ...roomData } = room;
                socket.broadcast.emit("playerJoinedRoom", roomName, room.players.length, socket.data.username);
                socket.emit("currentRoomData", roomData);

                if (acknowledgement) {
                    acknowledgement();
                }
            }
        } catch (error) {
            if (error instanceof Error) {
                socket.emit("error", JSON.stringify(error));
            }
        }
    };

    const leaveRoomHandler = async (acknowledgement?: () => void): Promise<void> => {
        const roomName = String(socket.data.currentRoom);
        const room = roomsService.getRoom(roomName);
        const playersLeft = roomsService.leaveRoom(roomName, socket.data.username);

        await socket.leave(roomName);
        socket.data.currentRoom = null;

        if (room && playersLeft) {
            namespace.emit("playerLeftRoom", roomName, room.players.length, socket.data.username);

            if (roomsService.checkRoomReadiness(roomName)) {
                void roomsService.startGame(roomName);
            }
        } else if (playersLeft === Number(null)) {
            roomsService.closeRoom(roomName);
            namespace.emit("roomClosed", roomName);
        }

        if (acknowledgement) {
            acknowledgement();
        }
    };

    const toggleReadiness = (acknowledgement?: () => void): void => {
        const { currentRoom, username } = socket.data;

        if (currentRoom) {
            const status = roomsService.toggleReadiness(currentRoom, username);

            namespace.to(currentRoom).emit("readinessUpdate", username, status);

            if (roomsService.checkRoomReadiness(currentRoom)) {
                void roomsService.startGame(currentRoom);
            }

            if (acknowledgement) {
                acknowledgement();
            }
        }
    };

    const updateProgress = (typed: string): void => {
        const { currentRoom, username } = socket.data;

        if (currentRoom) {
            roomsService.updateGameProgress(currentRoom, typed, username);
        }
    };

    const disconnectHandler = (): void => {
        const { currentRoom, username } = socket.data;

        if (currentRoom) {
            const playersLeft = roomsService.leaveRoom(currentRoom, username);

            if (playersLeft === Number(null)) {
                roomsService.closeRoom(currentRoom);
                socket.broadcast.emit("roomClosed", currentRoom);
            } else if (playersLeft) {
                socket.broadcast.emit("playerLeftRoom", currentRoom, playersLeft, username);
            }
        }
    };

    socket.emit("avaibleRooms", rooms);

    socket.on("disconnect", disconnectHandler);
    socket.on("createRoom", createRoomHandler);
    socket.on("joinRoom", joinRoomHandler);
    socket.on("leaveRoom", leaveRoomHandler);
    socket.on("toggleReadiness", toggleReadiness);
    socket.on("updateProgress", updateProgress);
};

export { initRoomsHandler };
