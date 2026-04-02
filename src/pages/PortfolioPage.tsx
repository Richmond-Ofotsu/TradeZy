import { useNavigate } from "react-router-dom";
import { TrendingUp, TrendingDown } from "lucide-react";
import { usePortfolio, useMarketPrices, useBalance } from "@/hooks/useApi";
import { usd, qty, pct, baseAsset, coinIcon, coinColor } from "@/lib/helpers";

export default function PortfolioPage() {
  const nav = useNavigate();
  const { data: holdings } = usePortfolio();
  const { data: prices } = useMarketPrices();
  const { data: bal } = useBalance();

  const enriched = holdings?.map((h) => {
    const p = prices?.find((x) => baseAsset(x.symbol) === h.symbol);
    const cp = p?.lastPrice ?? h.averageBuyPrice;
    const val = h.quantity * cp;
    const cost = h.quantity * h.averageBuyPrice;
    const pnl = val - cost;
    const pnlP = cost > 0 ? (pnl / cost) * 100 : 0;
    return { ...h, val, pnl, pnlP };
  });

  const totalVal = enriched?.reduce((s, h) => s + h.val, 0) ?? 0;
  const totalPnl = enriched?.reduce((s, h) => s + h.pnl, 0) ?? 0;
  const card: React.CSSProperties = { background: "#fff", border: "1px solid #ebedf1", borderRadius: 10 };

  return (
    <div style={{ padding: 16, maxWidth: 900, margin: "0 auto" }}>
      <div className="grid grid-cols-1 sm:grid-cols-3" style={{ gap: 10, marginBottom: 16 }}>
        <div style={{ ...card, padding: 14 }}><div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6 }}>Portfolio</div><div style={{ fontSize: 20, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace" }}>{usd(totalVal)}</div></div>
        <div style={{ ...card, padding: 14 }}><div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6 }}>P&L</div><div style={{ fontSize: 20, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace", color: totalPnl >= 0 ? "#16a34a" : "#dc2626" }}>{totalPnl >= 0 ? "+" : ""}{usd(totalPnl)}</div></div>
        <div style={{ ...card, padding: 14 }}><div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6 }}>Net Worth</div><div style={{ fontSize: 20, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace" }}>{usd((bal?.balance ?? 0) + totalVal)}</div></div>
      </div>

      <div style={{ ...card, padding: 0 }}>
        <div style={{ padding: "0 14px", height: 40, lineHeight: "40px", borderBottom: "1px solid #f0f1f3" }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>Holdings</span>
        </div>
        {!enriched || enriched.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0", color: "#9ca3af", fontSize: 12 }}>No holdings</div>
        ) : (
          <div>
            {enriched.map((h) => (
              <div key={h.symbol} onClick={() => nav(`/trade/${h.symbol}USD`)}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 14px", height: 56, borderBottom: "1px solid #f8f9fb", cursor: "pointer" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "#f8f9fb"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
              >
                <div style={{ width: 34, height: 34, borderRadius: 8, background: coinColor(h.symbol + "USD"), display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{coinIcon(h.symbol + "USD")}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{h.symbol}</span>
                    {h.lockedQuantity > 0 && <span style={{ fontSize: 9, fontWeight: 600, padding: "1px 5px", borderRadius: 4, background: "rgba(202,138,4,0.06)", color: "#ca8a04" }}>{qty(h.lockedQuantity, 4)} locked</span>}
                  </div>
                  <div style={{ fontSize: 11, color: "#9ca3af" }}>{qty(h.quantity, 8)} · avg {usd(h.averageBuyPrice)}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 14, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace" }}>{usd(h.val)}</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: h.pnl >= 0 ? "#16a34a" : "#dc2626", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 2 }}>
                    {h.pnl >= 0 ? <TrendingUp style={{ width: 11, height: 11 }} /> : <TrendingDown style={{ width: 11, height: 11 }} />}
                    {pct(h.pnlP)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}