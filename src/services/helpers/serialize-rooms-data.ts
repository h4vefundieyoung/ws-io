import { MAXIMUM_USERS_FOR_ONE_ROOM } from "../../socket/config.js";
import { type RoomData } from "../../types/index.js";
import { type RoomsService } from "../rooms.service.js";

const serializeRoomsData = (rooms: ReturnType<RoomsService["getRooms"]>): RoomData[] => {
    return [...rooms]
        .filter(([_, room]) => !room.gameStarted && room.players.length < MAXIMUM_USERS_FOR_ONE_ROOM)
        .map(([roomName, room]) => ({ playersInRoom: room.players.length, roomName }));
};

export { serializeRoomsData };
