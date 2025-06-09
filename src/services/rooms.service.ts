import { SocketError } from "../errors/errors.js";
import { MAXIMUM_USERS_FOR_ONE_ROOM } from "../socket/config.js";
import { ErrorMessages } from "../types/index.js";

interface RoomEntity {
    gameStarted: boolean;
    name: string;
    players: RoomPlayer[];
}

interface RoomPlayer {
    playerName: string;
    playerStatus: boolean;
}

class RoomsService {
    private readonly rooms = new Map<string, RoomEntity>();

    public closeRoom(roomName: string): void {
        this.rooms.delete(roomName);
    }

    public createRoom(name: string): void {
        if (this.rooms.has(name)) {
            throw new SocketError(ErrorMessages.roomAlreadyExists, "room");
        }

        const roomEntity: RoomEntity = {
            gameStarted: false,
            name,
            players: []
        };
        this.rooms.set(name, roomEntity);
    }
    public getRoom(roomName: string): null | RoomEntity {
        return this.rooms.get(roomName) || null;
    }

    public getRooms(): typeof this.rooms {
        return this.rooms;
    }

    public joinRoom(roomName: string, playerName: string): void {
        const room = this.rooms.get(roomName);

        if (room?.players.length === MAXIMUM_USERS_FOR_ONE_ROOM) {
            throw new SocketError(ErrorMessages.roomHasNoSpace, "room");
        }

        room?.players.push({ playerName, playerStatus: false });
    }

    public leaveRoom(roomName: string, playerName: string): null | number {
        const room = this.rooms.get(roomName);

        if (!room) {
            return null;
        }

        room.players = room.players.filter(({ playerName: _playerName }) => _playerName !== playerName);

        return room.players.length;
    }
}

export { RoomsService };
