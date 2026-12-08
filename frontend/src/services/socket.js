
import { io } from "socket.io-client";

export const createChatSocket = () => {
  const socketPath = import.meta.env.DEV
    ? "/socket.io"
    : "/lastlinkportal/backend/socket.io";

  return io("/", {
    path: socketPath,

    withCredentials: true,
    autoConnect: false,

    transports: [
      "polling",
      "websocket",
    ],

    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,

    timeout: 15000,
  });
};
