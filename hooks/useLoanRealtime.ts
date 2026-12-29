"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { isDevMockAuthEnabled } from "@/services/authService";
import type { LoanApplicationSummary } from "@/types/loanApplication";

export type LoanRealtimeEventType =
  | "loan:submitted"
  | "loan:updated"
  | "loan:reviewed"
  | "loan:disbursed"
  | "loan:deleted";

export interface LoanRealtimeEvent {
  type: LoanRealtimeEventType;
  application: LoanApplicationSummary & { id: string };
  timestamp: string;
}

function resolveWebSocketUrl(): string | null {
  if (typeof window === "undefined") return null;

  const explicitWs = (process.env.NEXT_PUBLIC_WS_URL ?? "").trim();
  if (explicitWs) return explicitWs;

  const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "")
    .trim()
    .replace(/\/+$/, "");
  if (apiBase) {
    return `${apiBase.replace(/^http/i, "ws")}/ws`;
  }

  const protocol = window.location.protocol === "https:" ? "wss" : "ws";
  return `${protocol}://${window.location.hostname}:4000/ws`;
}

/**
 * Subscribes to real-time loan events over WebSocket (`/ws`) with automatic
 * exponential-backoff reconnection. Updates connected dashboards immediately
 * whenever any Cashier submits or any Boss edits/approves/rejects a form.
 */
export function useLoanRealtime(onEvent: (event: LoanRealtimeEvent) => void) {
  const { isAuthenticated } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const onEventRef = useRef(onEvent);

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    if (!isAuthenticated || isDevMockAuthEnabled()) {
      setIsConnected(false);
      return;
    }

    const wsUrl = resolveWebSocketUrl();
    if (!wsUrl) return;

    let active = true;
    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let attempt = 0;

    const connect = () => {
      if (!active) return;

      try {
        socket = new WebSocket(wsUrl);
      } catch {
        scheduleReconnect();
        return;
      }

      socket.onopen = () => {
        if (!active) return;
        attempt = 0;
        setIsConnected(true);
      };

      socket.onmessage = (messageEvent) => {
        if (!active) return;
        try {
          const parsed = JSON.parse(String(messageEvent.data)) as {
            type?: string;
            application?: LoanApplicationSummary;
            timestamp?: string;
          };

          if (
            (parsed.type === "loan:submitted" ||
              parsed.type === "loan:updated" ||
              parsed.type === "loan:reviewed" ||
              parsed.type === "loan:disbursed" ||
              parsed.type === "loan:deleted") &&
            parsed.application
          ) {
            onEventRef.current({
              type: parsed.type,
              application: parsed.application,
              timestamp: parsed.timestamp ?? new Date().toISOString(),
            });
          }
        } catch {
          // Ignore malformed frames
        }
      };

      socket.onclose = () => {
        if (!active) return;
        setIsConnected(false);
        scheduleReconnect();
      };

      socket.onerror = () => {
        if (!active) return;
        setIsConnected(false);
      };
    };

    const scheduleReconnect = () => {
      if (!active) return;
      const delayMs = Math.min(15_000, 1000 * 2 ** attempt);
      attempt = Math.min(attempt + 1, 5);
      reconnectTimer = setTimeout(connect, delayMs);
    };

    connect();

    return () => {
      active = false;
      setIsConnected(false);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (socket) {
        socket.onopen = null;
        socket.onmessage = null;
        socket.onclose = null;
        socket.onerror = null;
        socket.close();
      }
    };
  }, [isAuthenticated]);

  return { isConnected };
}
