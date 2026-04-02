import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard, CandlestickChart, Wallet, ScrollText,
  PieChart, Bell, LogOut, Zap, Menu, 
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useBalance } from "@/hooks/useApi";
import { usd } from "@/lib/helpers";

const NAV = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/trade", icon: CandlestickChart, label: "Trade" },
  { to: "/wallet", icon: Wallet, label: "Wallet" },
  { to: "/orders", icon: ScrollText, label: "Orders" },
  { to: "/portfolio", icon: PieChart, label: "Portfolio" },
  { to: "/notifications", icon: Bell, label: "Alerts" },
];

const TITLES: Record<string, string> = {
  dashboard: "Dashboard", trade: "Trades", wallet: "Wallet",
  orders: "Orders", portfolio: "Portfolio", notifications: "Alerts",
};

function SidebarNav({ onNav }: { onNav?: () => void }) {
  const logout = useAuthStore((s) => s.logout);
  const profile = useAuthStore((s) => s.profile);

  return (
    <>
      {/* Brand */}
      <div style={{ height: 48, display: "flex", alignItems: "center", gap: 8, padding: "0 14px", borderBottom: "1px solid #ebedf1", flexShrink: 0 }}>
        <div style={{ width: 28, height: 28, borderRadius: 7, background: "#3884ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Zap style={{ width: 14, height: 14, color: "#fff" }} />
        </div>
        <span style={{ fontSize: 14, fontWeight: 700, color: "#1b1f26" }}>NexTrade</span>
      </div>

      {/* Links */}
      <nav style={{ flex: 1, padding: "6px 8px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 1 }}>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNav}
            style={({ isActive }) => ({
              display: "flex", alignItems: "center", gap: 10,
              padding: "7px 10px", borderRadius: 7, fontSize: 13, fontWeight: isActive ? 600 : 500,
              color: isActive ? "#3884ff" : "#6b7280",
              background: isActive ? "#eef3ff" : "transparent",
              textDecoration: "none", transition: "all 0.12s",
            })}
            onMouseEnter={(e) => {
              if (e.currentTarget.getAttribute("aria-current") !== "page") {
                e.currentTarget.style.background = "#f4f5f7";
                e.currentTarget.style.color = "#1b1f26";
              }
            }}
            onMouseLeave={(e) => {
              if (e.currentTarget.getAttribute("aria-current") !== "page") {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "#6b7280";
              }
            }}
          >
            <Icon style={{ width: 16, height: 16, flexShrink: 0 }} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div style={{ borderTop: "1px solid #ebedf1", padding: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", marginBottom: 2 }}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#3884ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 11, flexShrink: 0 }}>
            {profile?.fullName?.charAt(0) ?? "?"}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#1b1f26", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profile?.fullName ?? "User"}</div>
            <div style={{ fontSize: 10, color: "#9ca3af", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profile?.email ?? ""}</div>
          </div>
        </div>
        <button
          onClick={logout}
          style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 10px", width: "100%", borderRadius: 7, fontSize: 12, fontWeight: 500, color: "#9ca3af", background: "transparent", border: "none", cursor: "pointer" }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "#dc2626"; e.currentTarget.style.background = "#fef2f2"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "#9ca3af"; e.currentTarget.style.background = "transparent"; }}
        >
          <LogOut style={{ width: 14, height: 14 }} />
          Log out
        </button>
      </div>
    </>
  );
}

export default function AppShell() {
  const { data: bal } = useBalance();
  const seg = useLocation().pathname.split("/")[1] || "dashboard";
  const [open, setOpen] = useState(false);

  return (
    <div style={{ display: "flex", height: "100%", overflow: "hidden" }}>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex" style={{ width: 200, flexShrink: 0, flexDirection: "column", background: "#fff", borderRight: "1px solid #ebedf1" }}>
        <SidebarNav />
      </aside>

      {/* Mobile overlay */}
      {open && <div className="lg:hidden" style={{ position: "fixed", inset: 0, zIndex: 40, background: "rgba(0,0,0,0.2)" }} onClick={() => setOpen(false)} />}

      {/* Mobile drawer */}
      <aside
        className="lg:hidden"
        style={{
          position: "fixed", top: 0, left: 0, bottom: 0, width: 220, zIndex: 50,
          display: "flex", flexDirection: "column", background: "#fff",
          transform: open ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.18s ease",
          boxShadow: open ? "4px 0 20px rgba(0,0,0,0.08)" : "none",
        }}
      >
        <SidebarNav onNav={() => setOpen(false)} />
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>
        {/* Topbar */}
        <header style={{ height: 48, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", background: "#fff", borderBottom: "1px solid #ebedf1", flexShrink: 0, gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              className="menu"
              onClick={() => setOpen(true)}
              style={{ width: 32, height: 32, borderRadius: 6, border: "1px solid #ebedf1", background: "#fff", cursor: "pointer", alignItems: "center", justifyContent: "center", color: "#6b7280" }}
            >
              <Menu style={{ width: 16, height: 16 }} />
            </button>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#1b1f26" }}>{TITLES[seg] ?? seg}</span>
          </div>
          {bal && (
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 12 }}>
              <div className="hidden sm:flex" style={{ alignItems: "center", gap: 4 }}>
                <span style={{ color: "#9ca3af" }}>Avail</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 600, color: "#16a34a" }}>{usd(bal.availableBalance)}</span>
              </div>
              {bal.lockedBalance > 0 && (
                <div className="hidden md:flex" style={{ alignItems: "center", gap: 4 }}>
                  <span style={{ color: "#9ca3af" }}>Lock</span>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 600, color: "#ca8a04" }}>{usd(bal.lockedBalance)}</span>
                </div>
              )}
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ color: "#9ca3af" }}>Bal</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: "#1b1f26" }}>{usd(bal.balance)}</span>
              </div>
            </div>
          )}
        </header>

        <main style={{ flex: 1, overflow: "auto" }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}