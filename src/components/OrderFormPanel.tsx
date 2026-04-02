import { useState } from "react";
import { usePlaceOrder, useBalance, useHolding } from "@/hooks/useApi";
import { usd, qty as fmtQty, baseAsset } from "@/lib/helpers";
import type { MarketPriceDto } from "@/types";

export default function OrderFormPanel({ symbol, marketPrice }: { symbol: string; marketPrice?: MarketPriceDto }) {
  const [side, setSide] = useState<"Buy" | "Sell">("Buy");
  const [price, setPrice] = useState("");
  const [amount, setAmount] = useState("");

  const base = baseAsset(symbol);
  const { data: bal } = useBalance();
  const { data: holding } = useHolding(base);
  const place = usePlaceOrder();

  const numP = parseFloat(price) || 0;
  const numQ = parseFloat(amount) || 0;
  const total = numP * numQ;
  const isBuy = side === "Buy";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numP <= 0 || numQ <= 0) return;
    place.mutate({ symbol, side, price: numP, quantity: numQ }, { onSuccess: () => { setPrice(""); setAmount(""); } });
  };

  const fillPct = (p: number) => {
    if (isBuy && bal && numP > 0) setAmount(((bal.availableBalance * p) / 100 / numP).toFixed(8));
    else if (!isBuy && holding) setAmount(((holding.availableQuantity * p) / 100).toFixed(8));
  };

  const inp: React.CSSProperties = {
    width: "100%", background: "#f8f9fb", border: "1px solid #ebedf1", borderRadius: 6,
    padding: "7px 10px", fontSize: 12, fontFamily: "'JetBrains Mono',monospace", color: "#1b1f26", outline: "none",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", marginBottom: 10 }}>
        {(["Buy", "Sell"] as const).map((s) => (
          <button key={s} onClick={() => setSide(s)} style={{
            flex: 1, padding: "7px 0", fontSize: 12, fontWeight: 700, border: "none", cursor: "pointer",
            borderRadius: s === "Buy" ? "6px 0 0 6px" : "0 6px 6px 0",
            background: side === s ? (s === "Buy" ? "#16a34a" : "#dc2626") : "#f0f1f3",
            color: side === s ? "#fff" : "#9ca3af",
          }}>{s}</button>
        ))}
      </div>

      <form onSubmit={submit} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <label style={{ fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase" }}>Price</label>
            {marketPrice && <button type="button" onClick={() => setPrice(marketPrice.lastPrice.toString())} style={{ fontSize: 10, color: "#3884ff", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Last</button>}
          </div>
          <input type="number" step="any" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" style={inp} />
        </div>

        <div>
          <label style={{ fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", display: "block", marginBottom: 4 }}>Qty ({base})</label>
          <input type="number" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" style={inp} />
        </div>

        <div style={{ display: "flex", gap: 3 }}>
          {[25, 50, 75, 100].map((p) => (
            <button key={p} type="button" onClick={() => fillPct(p)} style={{ flex: 1, padding: "4px 0", fontSize: 10, fontWeight: 600, color: "#9ca3af", background: "#f4f5f7", border: "1px solid #ebedf1", borderRadius: 4, cursor: "pointer" }}>{p}%</button>
          ))}
        </div>

        <div style={{ padding: 8, background: "#f8f9fb", borderRadius: 6, fontSize: 11 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
            <span style={{ color: "#9ca3af" }}>Total</span>
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: "#1b1f26" }}>{usd(total)}</span>
          </div>
          {isBuy && bal && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#9ca3af" }}>Avail</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", color: "#6b7280" }}>{usd(bal.availableBalance)}</span>
            </div>
          )}
          {!isBuy && holding && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#9ca3af" }}>Avail {base}</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", color: "#6b7280" }}>{fmtQty(holding.availableQuantity, 8)}</span>
            </div>
          )}
        </div>

        <button type="submit" disabled={numP <= 0 || numQ <= 0 || place.isPending} style={{
          marginTop: "auto", padding: "9px 0", borderRadius: 6, fontSize: 12, fontWeight: 700,
          border: "none", color: "#fff", cursor: numP <= 0 || numQ <= 0 ? "not-allowed" : "pointer",
          opacity: numP <= 0 || numQ <= 0 || place.isPending ? 0.35 : 1,
          background: isBuy ? "#16a34a" : "#dc2626",
        }}>
          {place.isPending ? "Placing…" : `${side} ${base}`}
        </button>
      </form>
    </div>
  );
}