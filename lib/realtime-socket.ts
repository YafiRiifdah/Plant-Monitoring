"use client"

import { io, type Socket } from "socket.io-client"
import { BACKEND_URL } from "@/lib/backend"

let realtimeSocket: Socket | undefined

export function getRealtimeSocket() {
  if (!realtimeSocket) {
    realtimeSocket = io(BACKEND_URL, {
      autoConnect: false,
      transports: ["polling", "websocket"],
    })
  }

  return realtimeSocket
}
