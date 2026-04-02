import { useNavigate } from "react-router-dom";
import { TrendingUp, TrendingDown, Wallet, PieChart, Activity, ArrowRight } from "lucide-react";
import { useBalance, usePortfolio, useMarketPrices, useOrders, useMyTrades } from "@/hooks/useApi";
import { usd, qty, pct, baseAsset, coinIcon, coinColor, timeAgo } from "@/lib/helpers";

export default function DashboardPage() {
  const nav = useNavigate();
  const { data: bal } = useBalance();
  const { data: portfolio } = usePortfolio();
  const { data: prices } = useMarketPrices();
  const { data: openOrders } = useOrders("open");
  const { data: myTrades } = useMyTrades();

  const portVal = portfolio?.reduce((s, h) => {
    const p = prices?.find((x) => baseAsset(x.symbol) === h.symbol);
    return s + h.quantity * (p?.lastPrice ?? h.averageBuyPrice);
  }, 0) ?? 0;

  const card: React.CSSProperties = { background: "#fff", border: "1px solid #ebedf1", borderRadius: 10 };

  return (
    <div style={{ padding: 16, maxWidth: 1100, margin: "0 auto" }}>
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4" style={{ gap: 10, marginBottom: 16 }}>
        {[
          { label: "Total", val: usd((bal?.balance ?? 0) + portVal), ic: <Wallet style={{ width: 14, height: 14, color: "#3884ff" }} />, bg: "rgba(56,132,255,0.06)" },
          { label: "Cash", val: usd(bal?.availableBalance ?? 0), ic: <TrendingUp style={{ width: 14, height: 14, color: "#16a34a" }} />, bg: "rgba(22,163,74,0.06)" },
          { label: "Portfolio", val: usd(portVal), ic: <PieChart style={{ width: 14, height: 14, color: "#7c3aed" }} />, bg: "rgba(124,58,237,0.06)" },
          { label: "Orders", val: String(openOrders?.length ?? 0), ic: <Activity style={{ width: 14, height: 14, color: "#ca8a04" }} />, bg: "rgba(202,138,4,0.06)" },
        ].map((s) => (
          <div key={s.label} style={{ ...card, padding: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 7, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>{s.ic}</div>
              <span style={{ fontSize: 11, color: "#9ca3af", fontWeight: 500 }}>{s.label}</span>
            </div>
            <p style={{ fontSize: 18, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace", color: "#1b1f26" }}>{s.val}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5" style={{ gap: 12 }}>
        {/* Markets */}
        <div className="lg:col-span-3" style={{ ...card, padding: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", height: 40, borderBottom: "1px solid #f0f1f3" }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Markets</span>
            <button onClick={() => nav("/trade")} style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 11, color: "#3884ff", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Trade <ArrowRight style={{ width: 12, height: 12 }} /></button>
          </div>
          {prices?.map((p) => {
            const b = baseAsset(p.symbol);
            const up = p.changePercent24h >= 0;
            return (
              <div key={p.symbol} onClick={() => nav(`/trade/${p.symbol}`)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 14px", height: 48, borderBottom: "1px solid #f8f9fb", cursor: "pointer" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "#f8f9fb"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
              >
                <div style={{ width: 30, height: 30, borderRadius: 8, background: coinColor(p.symbol), display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 12, flexShrink: 0 }}>{coinIcon(p.symbol)}</div>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{b}</span>
                  <span style={{ fontSize: 10, color: "#9ca3af", marginLeft: 3 }}>/USD</span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 13, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace" }}>{usd(p.lastPrice)}</div>
                  <div style={{ fontSize: 10, fontWeight: 600, color: up ? "#16a34a" : "#dc2626", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 2 }}>
                    {up ? <TrendingUp style={{ width: 10, height: 10 }} /> : <TrendingDown style={{ width: 10, height: 10 }} />}
                    {pct(p.changePercent24h)}
                  </div>
                </div>
              </div>
            );
          })}
          {(!prices || prices.length === 0) && <div style={{ textAlign: "center", padding: "40px 0", color: "#9ca3af", fontSize: 12 }}>No data</div>}
        </div>

        {/* My Trades */}
        <div className="lg:col-span-2" style={{ ...card, padding: 0 }}>
          <div style={{ padding: "0 14px", height: 40, lineHeight: "40px", borderBottom: "1px solid #f0f1f3" }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>My Trades</span>
          </div>
          <div style={{ maxHeight: 340, overflowY: "auto" }}>
            {myTrades && myTrades.length > 0 ? myTrades.slice(0, 10).map((t) => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", height: 42, borderBottom: "1px solid #f8f9fb" }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{baseAsset(t.symbol)}/USD</div>
                  <div style={{ fontSize: 10, color: "#9ca3af" }}>{timeAgo(t.createdAt)} ago</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 12, fontFamily: "'JetBrains Mono',monospace", fontWeight: 600 }}>{usd(t.total)}</div>
                  <div style={{ fontSize: 10, fontFamily: "'JetBrains Mono',monospace", color: "#9ca3af" }}>{qty(t.quantity, 4)} @ {usd(t.price)}</div>
                </div>
              </div>
            )) : <div style={{ textAlign: "center", padding: "40px 0", color: "#9ca3af", fontSize: 12 }}>No trades</div>}
          </div>
        </div>
      </div>

      {/* Holdings */}
      {portfolio && portfolio.length > 0 && (
        <div style={{ ...card, padding: 0, marginTop: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", height: 40, borderBottom: "1px solid #f0f1f3" }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Holdings</span>
            <button onClick={() => nav("/portfolio")} style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 11, color: "#3884ff", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>All <ArrowRight style={{ width: 12, height: 12 }} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" style={{ gap: 10, padding: 12 }}>
            {portfolio.map((h) => {
              const p = prices?.find((x) => baseAsset(x.symbol) === h.symbol);
              const val = h.quantity * (p?.lastPrice ?? h.averageBuyPrice);
              const cost = h.quantity * h.averageBuyPrice;
              const pnl = val - cost;
              const pnlP = cost > 0 ? (pnl / cost) * 100 : 0;
              return (
                <div key={h.symbol} onClick={() => nav(`/trade/${h.symbol}USD`)} style={{ padding: 12, background: "#f8f9fb", border: "1px solid #f0f1f3", borderRadius: 8, cursor: "pointer" }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#d0d5dd"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#f0f1f3"; }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 24, height: 24, borderRadius: 6, background: coinColor(h.symbol + "USD"), display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 10 }}>{coinIcon(h.symbol + "USD")}</div>
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{h.symbol}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace" }}>{usd(val)}</div>
                      <div style={{ fontSize: 10, color: "#9ca3af" }}>{qty(h.quantity)} · avg {usd(h.averageBuyPrice)}</div>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 6px", borderRadius: 4, background: pnl >= 0 ? "rgba(22,163,74,0.06)" : "rgba(220,38,38,0.06)", color: pnl >= 0 ? "#16a34a" : "#dc2626" }}>{pct(pnlP)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}