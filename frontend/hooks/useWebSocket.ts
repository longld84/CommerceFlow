"use client";

import { useEffect, useRef, useState, useCallback } from "react";

export function useWebSocket(url: string = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:8080/ws") {
  const [isConnected, setIsConnected] = useState(false);
  const stompClientRef = useRef<any>(null);

  const connect = useCallback(() => {
    // Luồng kết nối STOMP/SockJS sẽ được hoàn thiện ở Giai đoạn 5
    setIsConnected(false);
  }, [url]);

  const disconnect = useCallback(() => {
    if (stompClientRef.current) {
      stompClientRef.current.disconnect?.();
      setIsConnected(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return { isConnected, connect, disconnect };
}

