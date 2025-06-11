import { SocketError } from "../errors/errors.js";
import { type Game } from "../modules/game.js";
import { MAXIMUM_USERS_FOR_ONE_ROOM } from "../socket/config.js";
import { ErrorMessages, type RoomEntity } from "../types/index.js";

interface ExtendedRoomEntity extends RoomEntity {
    game: Game;
}

class RoomsService {
    private readonly rooms = new Map<string, ExtendedRoomEntity>();

    checkRoomReadiness(roomName: string): boolean {
        const room = this.rooms.get(roomName);

        if (!room?.players.length) {
            return false;
        }

        return room.players.every(({ playerStatus }) => playerStatus);
    }

    public closeRoom(roomName: string): void {
        const room = this.rooms.get(roomName);

        if (room) {
            this.rooms.delete(roomName);
            this.stopGame(roomName);
        }
    }

    public createRoom(name: string, game: Game): void {
        if (this.rooms.has(name)) {
            throw new SocketError(ErrorMessages.roomAlreadyExists, "room");
        }

        const roomEntity: ExtendedRoomEntity = {
            game,
            gameStarted: false,
            name,
            players: []
        };

        this.rooms.set(name, roomEntity);
    }

    public getRoom(roomName: string): ExtendedRoomEntity | null {
        return this.rooms.get(roomName) || null;
    }

    getRoomPlayers(roomName: string): RoomEntity["players"] {
        const room = this.rooms.get(roomName);

        return room ? room.players : [];
    }

    public getRooms(): typeof this.rooms {
        return this.rooms;
    }

    invalidateRoomReadiness(roomName: string): void {
        const room = this.rooms.get(roomName);

        if (room) {
            for (const player of room.players) {
                player.playerStatus = false;
            }
        }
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
        room.game.removePlayer(playerName);

        return room.players.length;
    }

    async startGame(roomName: string): Promise<void> {
        const room = this.rooms.get(roomName);

        if (room) {
            const players = room.players.map(({ playerName }) => playerName);
            room.gameStarted = true;
            await room.game.startGame(players);
            room.gameStarted = false;
        }
    }

    stopGame(roomName: string): void {
        const room = this.rooms.get(roomName);

        if (room) {
            room.game.stopGame();
            room.gameStarted = false;
        }
    }

    public toggleReadiness(roomName: string, playerName: string): boolean {
        const room = this.rooms.get(roomName);
        const player = room?.players.find(({ playerName: _playerName }) => playerName === _playerName);

        if (player) {
            player.playerStatus = !player.playerStatus;
        }

        return player?.playerStatus || false;
    }

    updateGameProgress(roomName: string, char: string, username: string): void {
        const room = this.rooms.get(roomName);

        if (room) {
            room.game.emitProgress(char, username);
        }
    }
}

export { RoomsService };
