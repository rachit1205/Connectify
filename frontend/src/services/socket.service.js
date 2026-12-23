import { io } from "socket.io-client";
import { apiOrigin } from "./api";

const socket = io(apiOrigin, {
    withCredentials: true,
    addTrailingSlash: false,
    autoConnect: false
});

export default socket;