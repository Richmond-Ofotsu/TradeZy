import { useState } from "react";
import { useOrders, useCancelOrder } from "@/hooks/useApi";
import { usd, qty, fmtDate, baseAsset } from "@/lib/helpers";
import { X } from "lucide-react";

const TABS = ["all", "open", "filled", "cancelled"] as const;
const SC: Record<string, { c: string; bg: string }> = {
  Pending: { c: "#ca8a04", bg: "rgba(202,138,4,0.06)" },
  PartiallyFilled: { c: "#3884ff", bg: "rgba(56,132,255,0.06)" },
  Filled: { c: "#16a34a", bg: "rgba(22,163,74,0.06)" },
  Cancelled: { c: "#dc2626", bg: "rgba(220,38,38,0.06)" },
};

export default function OrdersPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("all");
  const { data: all } = useOrders();
  const { data: open } = useOrders("open");
  const cancel = useCancelOrder();

  const allArr = Array.isArray(all) ? all : [];
  const openArr = Array.isArray(open) ? open : [];
  const orders = tab === "open" ? openArr : tab === "filled" ? allArr.filter((o) => o.status === "Filled") : tab === "cancelled" ? allArr.filter((o) => o.status === "Cancelled") : allArr;

  return (
    <div style={{ padding: 16, maxWidth: 1050, margin: "0 auto" }}>
      <div style={{ background: "#fff", border: "1px solid #ebedf1", borderRadius: 10 }}>
        <div style={{ display: "flex", padding: "0 14px", borderBottom: "1px solid #f0f1f3", overflowX: "auto" }}>
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: "10px 14px", fontSize: 12, fontWeight: 500, background: "none", border: "none", textTransform: "capitalize",
              borderBottom: `2px solid ${tab === t ? "#3884ff" : "transparent"}`, color: tab === t ? "#3884ff" : "#9ca3af", cursor: "pointer", marginBottom: -1,
            }}>{t}</button>
          ))}
        </div>
        {orders.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0", color: "#9ca3af", fontSize: 12 }}>No orders</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse", minWidth: 600 }}>
              <thead>
                <tr style={{ color: "#9ca3af", borderBottom: "1px solid #f0f1f3", fontSize: 11 }}>
                  <th style={{ textAlign: "left", padding: "8px 12px", fontWeight: 500 }}>Pair</th>
                  <th style={{ textAlign: "left", padding: "8px 12px", fontWeight: 500 }}>Side</th>
                  <th style={{ textAlign: "right", padding: "8px 12px", fontWeight: 500 }}>Price</th>
                  <th style={{ textAlign: "right", padding: "8px 12px", fontWeight: 500 }}>Qty</th>
                  <th style={{ textAlign: "right", padding: "8px 12px", fontWeight: 500 }}>Total</th>
                  <th style={{ textAlign: "center", padding: "8px 12px", fontWeight: 500 }}>Status</th>
                  <th style={{ textAlign: "right", padding: "8px 12px", fontWeight: 500 }}>Date</th>
                  <th style={{ width: 28 }}></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const s = SC[o.status] ?? { c: "#6b7280", bg: "rgba(107,114,128,0.06)" };
                  return (
                    <tr key={o.id} style={{ borderBottom: "1px solid #f8f9fb" }}>
                      <td style={{ padding: "8px 12px", fontWeight: 600 }}>{baseAsset(o.symbol)}/USD</td>
                      <td style={{ padding: "8px 12px", fontWeight: 700, color: o.side === "Buy" ? "#16a34a" : "#dc2626" }}>{o.side}</td>
                      <td style={{ padding: "8px 12px", textAlign: "right", fontFamily: "'JetBrains Mono',monospace" }}>{usd(o.price)}</td>
                      <td style={{ padding: "8px 12px", textAlign: "right", fontFamily: "'JetBrains Mono',monospace", color: "#6b7280" }}>{qty(o.quantity)}</td>
                      <td style={{ padding: "8px 12px", textAlign: "right", fontFamily: "'JetBrains Mono',monospace", fontWeight: 600 }}>{usd(o.price * o.quantity)}</td>
                      <td style={{ padding: "8px 12px", textAlign: "center" }}>
                        <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 4, color: s.c, background: s.bg }}>{o.status}</span>
                      </td>
                      <td style={{ padding: "8px 12px", textAlign: "right", color: "#9ca3af", whiteSpace: "nowrap", fontSize: 11 }}>{fmtDate(o.createdAt)}</td>
                      <td style={{ padding: "4px" }}>
                        {(o.status === "Pending" || o.status === "PartiallyFilled") && (
                          <button onClick={() => cancel.mutate(o.id)} style={{ padding: 4, borderRadius: 4, color: "#9ca3af", background: "none", border: "none", cursor: "pointer" }}>
                            <X style={{ width: 12, height: 12 }} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}