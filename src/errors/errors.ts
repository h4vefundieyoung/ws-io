import { type ErrorTypes, type WSError } from "../types/index.js";

class SocketError extends Error implements WSError {
    message: string;
    type: ErrorTypes;

    constructor(message: string, type: ErrorTypes) {
        super(message);
        this.message = message;
        this.type = type;
    }
}

export { SocketError };
