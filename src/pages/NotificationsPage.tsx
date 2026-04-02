import { useNotifications } from "@/hooks/useApi";
import { fmtDate } from "@/lib/helpers";
import { Bell, Check, AlertCircle, ArrowDownLeft, Info, type LucideIcon } from "lucide-react";

const T: Record<string, { icon: LucideIcon; c: string; bg: string; label: string }> = {
  orderfilled: { icon: Check, c: "#16a34a", bg: "rgba(22,163,74,0.06)", label: "Filled" },
  tradeexecuted: { icon: Info, c: "#3884ff", bg: "rgba(56,132,255,0.06)", label: "Trade" },
  fundsdeposited: { icon: ArrowDownLeft, c: "#16a34a", bg: "rgba(22,163,74,0.06)", label: "Deposit" },
  ordercancelled: { icon: AlertCircle, c: "#dc2626", bg: "rgba(220,38,38,0.06)", label: "Cancelled" },
  ordercreated: { icon: Info, c: "#ca8a04", bg: "rgba(202,138,4,0.06)", label: "Order" },
};

export default function NotificationsPage() {
  const { data: raw } = useNotifications();
  const notifs = Array.isArray(raw) ? raw : [];

  return (
    <div style={{ padding: 16, maxWidth: 700, margin: "0 auto" }}>
      <div style={{ background: "#fff", border: "1px solid #ebedf1", borderRadius: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "0 14px", height: 40, borderBottom: "1px solid #f0f1f3" }}>
          <Bell style={{ width: 14, height: 14, color: "#9ca3af" }} />
          <span style={{ fontSize: 13, fontWeight: 700 }}>Notifications</span>
          {notifs.length > 0 && <span style={{ fontSize: 10, fontWeight: 600, padding: "1px 6px", borderRadius: 4, background: "rgba(56,132,255,0.06)", color: "#3884ff" }}>{notifs.length}</span>}
        </div>
        {notifs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0", color: "#9ca3af", fontSize: 12 }}>No notifications</div>
        ) : (
          <div>
            {notifs.map((n) => {
              const t = T[n.type.toLowerCase()] ?? { icon: Info, c: "#6b7280", bg: "rgba(107,114,128,0.06)", label: n.type };
              const Icon = t.icon;
              return (
                <div key={n.id} style={{ display: "flex", gap: 10, padding: "10px 14px", borderBottom: "1px solid #f8f9fb" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#f8f9fb"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                >
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: t.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                    <Icon style={{ width: 13, height: 13, color: t.c }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                      <span style={{ fontSize: 10, fontWeight: 600, padding: "1px 6px", borderRadius: 4, background: t.bg, color: t.c }}>{t.label}</span>
                      <span style={{ fontSize: 10, color: "#9ca3af" }}>{fmtDate(n.createdAt)}</span>
                    </div>
                    <p style={{ fontSize: 12, color: "#1b1f26", lineHeight: 1.5 }}>{n.message}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}