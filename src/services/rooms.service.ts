import { MAXIMUM_USERS_FOR_ONE_ROOM } from "../socket/config.js";

interface RoomEntity {
    name: string;
    players: RoomPlayer[];
}

interface RoomPlayer {
    playerName: string;
    playerStatus: boolean;
}

class RoomsService {
    private readonly rooms = new Map<string, RoomEntity>();

    public createRoom(name: string, playerName: string): void {
        if (this.rooms.has(name)) {
            throw new Error("The room with that name already exists");
        }

        const roomEntity = {
            name,
            players: [{ playerName, playerStatus: false }]
        };
        this.rooms.set(name, roomEntity);
    }

    public getRooms(): typeof this.rooms {
        return this.rooms;
    }

    public joinRoom(roomName: string, playerName: string): void {
        const room = this.rooms.get(roomName);

        if (!room || room.players.length === MAXIMUM_USERS_FOR_ONE_ROOM) {
            throw new Error("The room is full");
        }

        room.players.push({ playerName, playerStatus: false });
    }

    public leaveRooms(roomNames: string[], playerName: string): void {
        for (const roomName of roomNames) {
            const room = this.rooms.get(roomName);

            if (room) {
                const players = (room.players = room.players.filter(
                    ({ playerName: _playerName }) => playerName !== _playerName
                ));

                if (players.length === Number(null)) {
                    this.closeRoom(roomName);
                }
            }
        }
    }

    private closeRoom(roomName: string): void {
        this.rooms.delete(roomName);
    }
}

export { RoomsService };
