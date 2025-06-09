import { serializeRoomsData } from "../services/helpers/serialize-rooms-data.js";
import { roomsService } from "../services/index.js";
import { type GameNamespace, type GameSocket, type RoomData } from "../types/index.js";

function initRoomsHandler(socket: GameSocket, namespace: GameNamespace): void {
    const { username } = socket.data;
    const rooms: RoomData[] = serializeRoomsData(roomsService.getRooms());

    const joinRoom = async (roomName: string): Promise<void> => {
        roomsService.joinRoom(roomName, username);
        await socket.join(roomName);
        socket.data.currentRoom = roomName;
    };

    const createRoomHandler = async (roomName: string, acknowledgment?: () => void): Promise<void> => {
        try {
            roomsService.createRoom(roomName);
            await joinRoom(roomName);

            const usersInRoom = Number(roomsService.getRoom(roomName)?.players.length);
            namespace.emit("roomOpened", roomName, usersInRoom);

            if (acknowledgment) {
                acknowledgment();
            }
        } catch (error) {
            if (error instanceof Error) {
                socket.emit("error", JSON.stringify(error));
            }
        }
    };

    const joinRoomHandler = async (roomName: string, acknowledgment?: () => void): Promise<void> => {
        try {
            await joinRoom(roomName);
            const room = roomsService.getRoom(roomName);

            if (room) {
                namespace.emit("playerJoinedRoom", roomName, room.players.length);

                if (acknowledgment) {
                    acknowledgment();
                }
            }
        } catch (error) {
            if (error instanceof Error) {
                socket.emit("error", JSON.stringify(error));
            }
        }
    };

    const leaveRoomHandler = async (acknowledgment?: () => void): Promise<void> => {
        const roomName = String(socket.data.currentRoom);
        const room = roomsService.getRoom(roomName);
        const playersLeft = roomsService.leaveRoom(roomName, username);

        await socket.leave(roomName);
        socket.data.currentRoom = null;

        if (room && playersLeft) {
            namespace.emit("playerLeftRoom", roomName, room.players.length);
        } else if (playersLeft === Number(null)) {
            roomsService.closeRoom(roomName);
            namespace.emit("roomClosed", roomName);
        }

        if (acknowledgment) {
            acknowledgment();
        }
    };

    const disconnectHandler = (): void => {
        const { currentRoom, username } = socket.data;
        socket.removeAllListeners();

        if (currentRoom) {
            const playersLeft = roomsService.leaveRoom(currentRoom, username);

            if (playersLeft === Number(null)) {
                roomsService.closeRoom(currentRoom);
                socket.broadcast.emit("roomClosed", currentRoom);
            } else if (playersLeft) {
                socket.broadcast.emit("playerLeftRoom", currentRoom, playersLeft);
            }
        }
    };

    socket.emit("avaibleRooms", rooms);

    socket.on("disconnect", disconnectHandler);
    socket.on("createRoom", createRoomHandler);
    socket.on("joinRoom", joinRoomHandler);
    socket.on("leaveRoom", leaveRoomHandler);
}

export { initRoomsHandler };
