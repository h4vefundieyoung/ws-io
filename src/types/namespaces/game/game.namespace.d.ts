import { type Namespace, type Socket } from "socket.io";

interface ClientGameEvents {
    avaibleRooms(rooms: RoomData[]): void;
    currentRoomData(state: RoomEntity): void;
    error(error: string): void;
    playerJoinedRoom(roomName: string, playersInRoom: number, player: string): void;
    playerLeftRoom(roomName: string, playersInRoom: number, player: string): void;
    roomClosed(roomName: string): void;
    roomOpened(roomName: string, playersInRoom: number): void;
}

type GameNamespace = Namespace<ServerGameEvents, ClientGameEvents, unknown, SocketData>;
type GameSocket = Socket<ServerGameEvents, ClientGameEvents, unknown, SocketData>;

interface RoomData {
    playersInRoom: number;
    roomName: string;
}

interface RoomEntity {
    gameStarted: boolean;
    name: string;
    players: RoomPlayer[];
}

interface RoomPlayer {
    playerName: string;
    playerStatus: boolean;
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
    type RoomEntity,
    type ServerGameEvents,
    type SocketData
};
