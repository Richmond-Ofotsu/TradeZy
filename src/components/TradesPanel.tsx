import { useRecentTrades } from "@/hooks/useApi";
import { usd, qty, timeAgo } from "@/lib/helpers";

interface Props {
  symbol: string;
}

export default function TradesPanel({ symbol }: Props) {
  const { data: trades, isLoading } = useRecentTrades(symbol, 50);
  const list = Array.isArray(trades) ? trades : [];

  if (isLoading) {
    return (
      <div style={{ textAlign: "center", padding: "40px 20px", color: "#9ca3af", fontSize: 12 }}>
        Loading trades...
      </div>
    );
  }

  return (
    <div style={{ fontSize: 11, height: "100%" }}>
      {/* Header */}
      <div style={{
        display: "flex",
        padding: "0 10px",
        height: 28,
        alignItems: "center",
        color: "#9ca3af",
        fontWeight: 600,
        borderBottom: "1px solid #f0f1f3",
        fontSize: 10,
        textTransform: "uppercase",
        letterSpacing: "0.02em"
      }}>
        <span style={{ flex: 1 }}>Price</span>
        <span style={{ flex: 1, textAlign: "right" }}>Quantity</span>
        <span style={{ flex: 1, textAlign: "right" }}>Time</span>
      </div>

      {/* Trades List */}
      <div style={{ overflowY: "auto", maxHeight: 400 }}>
        {list.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "#d1d5db", fontSize: 12 }}>
            No recent trades
          </div>
        ) : (
          list.map((t) => (
            <div
              key={t.id}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "0 10px",
                height: 24,
                borderBottom: "1px solid #f9fafb",
                transition: "background 0.15s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"}
              onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
            >
              <span style={{
                flex: 1,
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
                fontWeight: 500,
                color: "#1b1f26"
              }}>
                {usd(t.price)}
              </span>
              <span style={{
                flex: 1,
                textAlign: "right",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
                color: "#6b7280"
              }}>
                {qty(t.quantity, 4)}
              </span>
              <span style={{ flex: 1, textAlign: "right", color: "#9ca3af", fontSize: 10 }}>
                {timeAgo(t.createdAt)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}