import { useState, useEffect, useRef } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { useSignalR } from "@/hooks/useSignalR";

import AppShell from "@/components/AppShell";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import DashboardPage from "@/pages/DashboardPage";
import TradePage from "@/pages/TradePage";
import WalletPage from "@/pages/WalletPage";
import OrdersPage from "@/pages/OrdersPage";
import PortfolioPage from "@/pages/PortfolioPage";
import NotificationsPage from "@/pages/NotificationsPage";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const ok = useAuthStore((s) => s.isAuthenticated && !!s.token);
  return ok ? <>{children}</> : <Navigate to="/login" replace />;
}

function RequireGuest({ children }: { children: React.ReactNode }) {
  const ok = useAuthStore((s) => s.isAuthenticated && !!s.token);
  return ok ? <Navigate to="/dashboard" replace /> : <>{children}</>;
}

// Check hydration synchronously before first render
function useHydration(): boolean {
  const [ready, setReady] = useState(() => useAuthStore.persist.hasHydrated());
  const subscribed = useRef(false);

  useEffect(() => {
    if (ready || subscribed.current) return;
    subscribed.current = true;

    const unsub = useAuthStore.persist.onFinishHydration(() => {
      setReady(true);
    });

    return unsub;
  }, [ready]);

  return ready;
}

export default function App() {
  const ready = useHydration();

  useSignalR();

  if (!ready) {
    return (
      <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0d14" }}>
        <div style={{ width: 20, height: 20, border: "2px solid #3884ff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<RequireGuest><LoginPage /></RequireGuest>} />
      <Route path="/register" element={<RequireGuest><RegisterPage /></RequireGuest>} />
      <Route path="/" element={<RequireAuth><AppShell /></RequireAuth>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="trade" element={<TradePage />} />
        <Route path="trade/:symbol" element={<TradePage />} />
        <Route path="wallet" element={<WalletPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="portfolio" element={<PortfolioPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}