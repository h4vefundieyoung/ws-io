const ErrorMessages = {
    roomAlreadyExists: "Room with that name already exists",
    roomHasNoSpace: "There is no avaible space in this room",
    userAlreadyExists: "Username already has been taken",
    usernameRequired: "Username is required"
} as const;

type ErrorTypes = "room" | "user";

interface WSError {
    message: string;
    type: ErrorTypes;
}

export { ErrorMessages, type ErrorTypes, type WSError };
