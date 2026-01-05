import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket() {
  if (typeof window === "undefined") return null;

  if (!socket) {
    const token = localStorage.getItem("accessToken");
    console.log('socket token',token)

    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL!, {
      auth: {
        token,
      },
      withCredentials: true,
      autoConnect: true,
    });

    socket.on("connect", () => {
      console.log("socket connected", socket?.id);
    });

    socket.on("disconnect", (reason) => {
      console.log("socket disconnected", reason);
    });

    socket.on("connect_error", (err) => {
      console.error("socket connect_error:", err.message);
    });
  }

  return socket;
}
