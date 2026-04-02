import { useOrders, useCancelOrder } from "@/hooks/useApi";
import { usd, qty, timeAgo, baseAsset } from "@/lib/helpers";
import { X } from "lucide-react";

export default function OpenOrdersPanel({ symbol }: { symbol?: string }) {
  const { data } = useOrders("open");
  const cancel = useCancelOrder();
  const all = Array.isArray(data) ? data : [];
  const orders = symbol ? all.filter((o) => o.symbol === symbol) : all;

  if (orders.length === 0) return <div style={{ textAlign: "center", padding: "20px 0", color: "#9ca3af", fontSize: 11 }}>No open orders</div>;

  return (
    <div style={{ overflowX: "auto", fontSize: 11 }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ color: "#9ca3af", borderBottom: "1px solid #f0f1f3", fontSize: 10 }}>
            <th style={{ textAlign: "left", padding: "6px 8px", fontWeight: 500 }}>Pair</th>
            <th style={{ textAlign: "left", padding: "6px 8px", fontWeight: 500 }}>Side</th>
            <th style={{ textAlign: "right", padding: "6px 8px", fontWeight: 500 }}>Price</th>
            <th style={{ textAlign: "right", padding: "6px 8px", fontWeight: 500 }}>Qty</th>
            <th style={{ textAlign: "right", padding: "6px 8px", fontWeight: 500 }}>Time</th>
            <th style={{ width: 24 }}></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} style={{ borderBottom: "1px solid #f8f9fb" }}>
              <td style={{ padding: "6px 8px", fontWeight: 600, color: "#1b1f26" }}>{baseAsset(o.symbol)}/USD</td>
              <td style={{ padding: "6px 8px", fontWeight: 700, color: o.side === "Buy" ? "#16a34a" : "#dc2626" }}>{o.side}</td>
              <td style={{ padding: "6px 8px", textAlign: "right", fontFamily: "'JetBrains Mono',monospace" }}>{usd(o.price)}</td>
              <td style={{ padding: "6px 8px", textAlign: "right", fontFamily: "'JetBrains Mono',monospace", color: "#6b7280" }}>{qty(o.quantity)}</td>
              <td style={{ padding: "6px 8px", textAlign: "right", color: "#9ca3af" }}>{timeAgo(o.createdAt)}</td>
              <td style={{ padding: "4px" }}>
                <button onClick={() => cancel.mutate(o.id)} style={{ padding: 3, borderRadius: 4, color: "#9ca3af", background: "none", border: "none", cursor: "pointer" }}>
                  <X style={{ width: 11, height: 11 }} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}