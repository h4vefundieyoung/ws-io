import { type Namespace, type Socket } from "socket.io";

interface ClientGameEvents {
    avaibleRooms(rooms: RoomData[]): void;
    error(message: string): void;
}

type GameNamespace = Namespace<ServerGameEvents, ClientGameEvents, unknown, SocketData>;
type GameSocket = Socket<ServerGameEvents, ClientGameEvents, unknown, SocketData>;

interface RoomData {
    roomName: string;
    usersIn: number;
}

interface ServerGameEvents {
    createRoom(roomName: string): void;
    createUser(id: string): void;
}

interface SocketData {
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
