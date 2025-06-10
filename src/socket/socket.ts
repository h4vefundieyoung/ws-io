import { type Server } from "socket.io";

import { SocketError } from "../errors/errors.js";
import { type GameNamespace, namespaces } from "../types/index.js";
import { ErrorMessages } from "../types/index.js";
import { initRoomsHandler } from "./rooms-handler.js";

const socketHandler = (io: Server): void => {
    const gameNamespace = io.of(namespaces.game) as GameNamespace;

    gameNamespace.on("connection", async (socket) => {
        const { username: _username } = socket.handshake.query;

        if (!_username) {
            socket.emit("error", JSON.stringify(new SocketError(ErrorMessages.usernameRequired, "user")));
            socket.disconnect();
        }

        const nsSockets = await io.of(namespaces.game).fetchSockets();
        const isUniqueName = nsSockets.every(({ data: { username } }) => _username !== username);

        if (!isUniqueName) {
            socket.emit("error", JSON.stringify(new SocketError(ErrorMessages.userAlreadyExists, "user")));
            socket.disconnect();
        }

        socket.data.username = String(_username);

        initRoomsHandler(socket, gameNamespace);
    });
};

export { socketHandler };
