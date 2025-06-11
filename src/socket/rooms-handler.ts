import { Game } from "../modules/game.js";
import { roomsService } from "../services/index.js";
import { type Acknowledgement, type GameNamespace, type GameSocket } from "../types/index.js";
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

    const invalidateClientReadiness = (): void => {
        const { currentRoom } = socket.data;

        if (currentRoom) {
            for (const { playerName } of roomsService.getRoomPlayers(currentRoom)) {
                namespace.to(currentRoom).emit("readinessUpdate", playerName, false);
            }
        }
    };

    const roomAvaible = (roomName: string): void => {
        const room = roomsService.getRoom(roomName);

        if (room?.players.length && room.players.length < MAXIMUM_USERS_FOR_ONE_ROOM && !room.gameStarted) {
            namespace.emit("roomOpened", roomName, room.players.length);
        }
    };

    const startGame = async (roomName: string): Promise<void> => {
        const room = roomsService.getRoom(roomName);

        if (room?.gameStarted) {
            return;
        }

        namespace.emit("roomClosed", roomName);
        await roomsService.startGame(roomName);
        roomsService.invalidateRoomReadiness(roomName);
        invalidateClientReadiness();
        roomAvaible(roomName);
    };

    const createRoomHandler = async (roomName: string, acknowledgement?: Acknowledgement): Promise<void> => {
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

    const joinRoomHandler = async (roomName: string, acknowledgement?: Acknowledgement): Promise<void> => {
        try {
            await joinRoom(roomName);
            const room = roomsService.getRoom(roomName);

            if (room) {
                const { game, ...roomData } = room;
                socket.broadcast.emit("playerJoinedRoom", roomName, room.players.length, socket.data.username);
                socket.emit("currentRoomData", roomData);

                if (room.players.length === MAXIMUM_USERS_FOR_ONE_ROOM) {
                    namespace.emit("roomClosed", roomName);
                }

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

    const leaveRoomHandler = async (acknowledgement?: Acknowledgement): Promise<void> => {
        const roomName = String(socket.data.currentRoom);
        const room = roomsService.getRoom(roomName);
        const playersLeft = roomsService.leaveRoom(roomName, socket.data.username);

        await socket.leave(roomName);
        socket.data.currentRoom = null;

        if (room && playersLeft) {
            namespace.emit("playerLeftRoom", roomName, playersLeft, socket.data.username);

            if (roomsService.checkRoomReadiness(roomName)) {
                await startGame(roomName);
                // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            } else if (playersLeft === MAXIMUM_USERS_FOR_ONE_ROOM - 1) {
                roomAvaible(roomName);
            }
        } else if (playersLeft === Number(null)) {
            roomsService.closeRoom(roomName);
            namespace.emit("roomClosed", roomName);
        }

        if (acknowledgement) {
            acknowledgement();
        }
    };

    const toggleReadiness = async (acknowledgement?: Acknowledgement): Promise<void> => {
        const { currentRoom, username } = socket.data;

        if (currentRoom) {
            const status = roomsService.toggleReadiness(currentRoom, username);

            namespace.to(currentRoom).emit("readinessUpdate", username, status);

            if (roomsService.checkRoomReadiness(currentRoom)) {
                await startGame(currentRoom);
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

                if (roomsService.checkRoomReadiness(currentRoom)) {
                    void startGame(currentRoom);
                }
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
