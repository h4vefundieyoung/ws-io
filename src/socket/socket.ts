import { type Server } from "socket.io";

import { namespaces } from "../types/index.js";
import { type GameNamespace } from "../types/index.js";

const socketHandler = (io: Server): void => {
    const gameNamespace = io.of(namespaces.game) as GameNamespace;

    gameNamespace.on("connection", async (socket) => {
        const { username: _username } = socket.handshake.query;

        if (!_username) {
            socket.emit("error", "Wrong input");
            socket.disconnect();
        }

        const nsSockets = await io.of(namespaces.game).fetchSockets();
        const isUniqueName = nsSockets.every(({ data: { username } }) => username !== username);

        if (!isUniqueName) {
            socket.emit("error", "Username already has been taken");
            socket.disconnect();
        }

        socket.data.username = String(_username);
    });
};

export { socketHandler };
