import { useMemo } from "react";
import { useOrderBook } from "@/hooks/useApi";
import { usd, qty } from "@/lib/helpers";

export default function OrderBookPanel({ symbol }: { symbol: string }) {
  const { data } = useOrderBook(symbol);

  const { asks, bids, maxQty } = useMemo(() => {
    if (!data) return { asks: [], bids: [], maxQty: 1 };
    const a = [...(data.asks ?? [])].sort((x, y) => x.price - y.price).slice(0, 14);
    const b = [...(data.bids ?? [])].sort((x, y) => y.price - x.price).slice(0, 14);
    const all = [...a, ...b].map((x) => x.quantity);
    return { asks: a.reverse(), bids: b, maxQty: Math.max(...all, 1) };
  }, [data]);

  const spread = asks.length > 0 && bids.length > 0 ? asks[asks.length - 1].price - bids[0].price : 0;

  const Row = ({ price, quantity, side }: { price: number; quantity: number; side: "ask" | "bid" }) => {
    const w = (quantity / maxQty) * 100;
    const color = side === "ask" ? "#dc2626" : "#16a34a";
    const bg = side === "ask" ? "rgba(220,38,38,0.04)" : "rgba(22,163,74,0.04)";
    return (
      <div style={{ position: "relative", display: "flex", alignItems: "center", padding: "0 8px", height: 20, fontFamily: "'JetBrains Mono',monospace", fontSize: 11 }}>
        <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: `${w}%`, background: bg }} />
        <span style={{ flex: 1, position: "relative", color }}>{usd(price)}</span>
        <span style={{ flex: 1, textAlign: "right", position: "relative", color: "#6b7280" }}>{qty(quantity)}</span>
        <span style={{ flex: 1, textAlign: "right", position: "relative", color: "#9ca3af", fontSize: 10 }}>{usd(price * quantity, 0)}</span>
      </div>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", fontSize: 11 }}>
      <div style={{ display: "flex", padding: "0 8px", height: 24, alignItems: "center", color: "#9ca3af", fontWeight: 500, borderBottom: "1px solid #f0f1f3", fontSize: 10 }}>
        <span style={{ flex: 1 }}>Price</span>
        <span style={{ flex: 1, textAlign: "right" }}>Qty</span>
        <span style={{ flex: 1, textAlign: "right" }}>Total</span>
      </div>
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
        {asks.map((a, i) => <Row key={`a${i}`} price={a.price} quantity={a.quantity} side="ask" />)}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 24, borderTop: "1px solid #f0f1f3", borderBottom: "1px solid #f0f1f3", background: "#f8f9fb", fontSize: 10 }}>
        <span style={{ fontWeight: 700, color: "#1b1f26", marginRight: 4 }}>{spread > 0 ? usd(spread) : "—"}</span>
        <span style={{ color: "#9ca3af" }}>spread</span>
      </div>
      <div style={{ flex: 1, overflow: "hidden" }}>
        {bids.map((b, i) => <Row key={`b${i}`} price={b.price} quantity={b.quantity} side="bid" />)}
      </div>
    </div>
  );
}