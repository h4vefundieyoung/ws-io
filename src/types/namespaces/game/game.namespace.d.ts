import { type Namespace, type Socket } from "socket.io";

type Acknowledgement = () => void;
type ClientGameEvents = GameEvents & RoomEvents;
interface GameEvents {
    gameEnd(results: string[]): void;
    gameProgressUpdate(progress: number, username: string): void;
    gameStarted(textId: number): void;
    gameTimer(time: number): void;
    pregameTimer(time: number): void;
    timerStarted(): void;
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

interface RoomEvents {
    avaibleRooms(rooms: RoomData[]): void;
    currentRoomData(state: RoomEntity): void;
    error(error: string): void;
    playerJoinedRoom(roomName: string, playersInRoom: number, player: string): void;
    playerLeftRoom(roomName: string, playersInRoom: number, player: string): void;
    readinessUpdate(userName: string, status: boolean): void;
    roomClosed(roomName: string): void;
    roomOpened(roomName: string, playersInRoom: number): void;
}

interface RoomPlayer {
    playerName: string;
    playerStatus: boolean;
}

interface ServerGameEvents {
    createRoom(roomName: string, acknowledgement?: Acknowledgement): void;
    joinRoom(roomName: string, acknowledgement?: Acknowledgement): void;
    leaveRoom(acknowledgement?: Acknowledgement): void;
    toggleReadiness(acknowledgement: Acknowledgement): void;
    updateProgress(char: string);
}

interface SocketData {
    currentRoom: null | string;
    username: string;
}

export {
    type Acknowledgement,
    type ClientGameEvents,
    type GameNamespace,
    type GameSocket,
    type RoomData,
    type RoomEntity,
    type ServerGameEvents,
    type SocketData
};
