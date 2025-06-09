import { type Namespace, type Socket } from "socket.io";

interface ClientGameEvents {
    avaibleRooms(rooms: RoomData[]): void;
    error(error: string): void;
    playerJoinedRoom(roomName: string, playersInRoom: number): void;
    playerLeftRoom(roomName: string, playersInRoom: number): void;
    roomClosed(roomName: string): void;
    roomOpened(roomName: string, playersInRoom: number): void;
}

type GameNamespace = Namespace<ServerGameEvents, ClientGameEvents, unknown, SocketData>;
type GameSocket = Socket<ServerGameEvents, ClientGameEvents, unknown, SocketData>;

interface RoomData {
    playersInRoom: number;
    roomName: string;
}

interface ServerGameEvents {
    createRoom(roomName: string, acknowledgment?: () => void): void;
    joinRoom(roomName: string, acknowledgment?: () => void): void;
    leaveRoom(acknowledgment?: () => void): void;
}

interface SocketData {
    currentRoom: null | string;
    username: string;
}

export {
    type ClientGameEvents,
    type GameNamespace,
    type GameSocket,
    type RoomData,
    type ServerGameEvents,
    type SocketData
};
