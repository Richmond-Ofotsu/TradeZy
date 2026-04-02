import { useEffect, useRef } from "react";
import * as signalR from "@microsoft/signalr";
import { useAuthStore } from "@/stores/authStore";
import { useRealtimeStore } from "@/stores/realtimeStore";
import toast from "react-hot-toast";

export function useSignalR() {
  const token = useAuthStore((s) => s.token);
  const isAuth = useAuthStore((s) => s.isAuthenticated);
  const connRef = useRef<signalR.HubConnection | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!isAuth || !token) return;

    // Prevent double-connect in React strict mode
    if (connRef.current) return;

    mountedRef.current = true;

    const conn = new signalR.HubConnectionBuilder()
      .withUrl("/hub/trading", { accessTokenFactory: () => token })
      .withAutomaticReconnect([0, 2000, 5000, 10000])
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    connRef.current = conn;

    conn.on("PriceUpdate", (d: { symbol: string; price: number; high24h: number; low24h: number; volume24h: number }) => {
      useRealtimeStore.getState().updatePrice(d);
    });

    conn.on("OrderFilled", (d: { side: string; quantity: number; price: number }) => {
      toast.success(`${d.side} filled: ${d.quantity} @ $${d.price}`);
    });

    conn.on("Notification", (d: { message: string }) => {
      toast(d.message, { icon: "🔔" });
    });

    conn.onreconnecting(() => toast("Reconnecting…", { icon: "🔄" }));
    conn.onreconnected(() => toast.success("Reconnected"));

    conn.start()
      .then(() => {
        if (mountedRef.current) {
          conn.invoke("SubscribeToMyUpdates").catch(() => {});
        }
      })
      .catch(() => {
        // Silently handle — connection may have been stopped during cleanup
      });

    return () => {
      mountedRef.current = false;
      const c = connRef.current;
      connRef.current = null;
      if (c) {
        c.stop().catch(() => {});
      }
    };
  }, [isAuth, token]);

  return connRef;
}