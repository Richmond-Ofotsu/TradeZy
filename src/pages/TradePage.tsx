// pages/TradePage.tsx
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { TrendingUp, TrendingDown, List } from "lucide-react";
import { useMarketPrice, useMarketPrices } from "@/hooks/useApi";
import { usd, pct, qty, baseAsset, coinIcon, coinColor } from "@/lib/helpers";
import OrderBookPanel from "@/components/OrderBookPanel";
import AllOrderBooksPanel from "@/components/AllOrderBooksPanel";
import OrderFormPanel from "@/components/OrderFormPanel";
import PriceChartPanel from "@/components/PriceChartPanel";
import TradesPanel from "@/components/TradesPanel";
import OpenOrdersPanel from "@/components/OpenOrdersPanel";

export default function TradePage() {
  const { symbol: param } = useParams();
  const nav = useNavigate();
  const { data: prices, isLoading: pricesLoading } = useMarketPrices();
  const [bottomTab, setBottomTab] = useState<"orders" | "trades">("orders");
  const [rightTab, setRightTab] = useState<"form" | "book">("form");
  const [leftTab, setLeftTab] = useState<"book" | "all">("book");

  // Use param or first available symbol from API
  const symbol = param ?? prices?.[0]?.symbol ?? "";

  useEffect(() => {
    if (!param && prices && prices.length > 0) {
      nav(`/trade/${prices[0].symbol}`, { replace: true });
    }
  }, [param, prices, nav]);

  const { data: mp } = useMarketPrice(symbol);

  // Tab button style helper
  const tabBtn = (active: boolean): React.CSSProperties => ({
    padding: "6px 12px",
    fontSize: 11,
    fontWeight: 500,
    background: "none",
    border: "none",
    borderBottom: `2px solid ${active ? "#3884ff" : "transparent"}`,
    color: active ? "#3884ff" : "#9ca3af",
    cursor: "pointer",
    marginBottom: -1,
  });

  const handleSymbolSelect = (newSymbol: string) => {
    nav(`/trade/${newSymbol}`);
    setLeftTab("book");
  };

  // Loading state
  if (pricesLoading && (!prices || prices.length === 0)) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        background: "#f4f5f7",
      }}>
        <div style={{ textAlign: "center", color: "#9ca3af", fontSize: 14 }}>
          Loading market data...
        </div>
      </div>
    );
  }

  // No data available
  if (!pricesLoading && (!prices || prices.length === 0) && !param) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        background: "#f4f5f7",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 14, color: "#6b7280", marginBottom: 8 }}>
            No trading pairs available
          </div>
          <div style={{ fontSize: 12, color: "#9ca3af" }}>
            Please place some orders to create the order book
          </div>
        </div>
      </div>
    );
  }

  const b = symbol ? baseAsset(symbol) : "---";
  const up = (mp?.changePercent24h ?? 0) >= 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden", background: "#f4f5f7" }}>
      {/* ── Ticker strip ── */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        padding: "0 6px",
        height: 38,
        background: "#fff",
        borderBottom: "1px solid #ebedf1",
        overflowX: "auto",
        flexShrink: 0,
      }}>
        {prices && prices.length > 0 ? (
          prices.map((p) => {
            const pb = baseAsset(p.symbol);
            const active = p.symbol === symbol;
            const pUp = p.changePercent24h >= 0;
            return (
              <button
                key={p.symbol}
                onClick={() => nav(`/trade/${p.symbol}`)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  flexShrink: 0,
                  padding: "4px 10px",
                  borderRadius: 5,
                  fontSize: 11,
                  cursor: "pointer",
                  background: active ? "#eef3ff" : "transparent",
                  border: active ? "1px solid #dbe4ff" : "1px solid transparent",
                  color: "#1b1f26",
                }}
              >
                <div style={{
                  width: 16,
                  height: 16,
                  borderRadius: 4,
                  background: coinColor(p.symbol),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 7,
                }}>
                  {coinIcon(p.symbol)}
                </div>
                <span style={{ fontWeight: 600 }}>{pb}</span>
                {p.lastPrice > 0 && (
                  <>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>
                      {usd(p.lastPrice)}
                    </span>
                    <span style={{ fontWeight: 600, color: pUp ? "#16a34a" : "#dc2626", fontSize: 10 }}>
                      {pct(p.changePercent24h)}
                    </span>
                  </>
                )}
              </button>
            );
          })
        ) : (
          <div style={{ padding: "0 10px", color: "#9ca3af", fontSize: 11 }}>
            No trading pairs available
          </div>
        )}
      </div>

      {/* ── Price bar ── */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "0 14px",
        height: 46,
        background: "#fff",
        borderBottom: "1px solid #ebedf1",
        flexShrink: 0,
        flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 28,
            height: 28,
            borderRadius: 7,
            background: symbol ? coinColor(symbol) : "#9ca3af",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontWeight: 700,
            fontSize: 12,
          }}>
            {symbol ? coinIcon(symbol) : "?"}
          </div>
          <span style={{ fontSize: 14, fontWeight: 700 }}>{b}/USD</span>
        </div>

        {mp && mp.lastPrice > 0 ? (
          <>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontSize: 18, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
                {usd(mp.lastPrice)}
              </span>
              <span style={{
                fontSize: 12,
                fontWeight: 600,
                color: up ? "#16a34a" : "#dc2626",
                display: "flex",
                alignItems: "center",
                gap: 2,
              }}>
                {up ? <TrendingUp style={{ width: 12, height: 12 }} /> : <TrendingDown style={{ width: 12, height: 12 }} />}
                {pct(mp.changePercent24h)}
              </span>
            </div>
            <div className="hidden md:flex" style={{ gap: 16, marginLeft: "auto", fontSize: 11 }}>
              <div>
                <span style={{ color: "#9ca3af" }}>H </span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: "#16a34a" }}>
                  {mp.high24h > 0 ? usd(mp.high24h) : "—"}
                </span>
              </div>
              <div>
                <span style={{ color: "#9ca3af" }}>L </span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: "#dc2626" }}>
                  {mp.low24h > 0 ? usd(mp.low24h) : "—"}
                </span>
              </div>
              <div>
                <span style={{ color: "#9ca3af" }}>V </span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>
                  {mp.volume24h > 0 ? qty(mp.volume24h, 2) : "—"}
                </span>
              </div>
            </div>
          </>
        ) : (
          <div style={{ fontSize: 12, color: "#9ca3af" }}>
            Awaiting price data...
          </div>
        )}
      </div>

      {/* ── Main grid ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

        {/* Left: Order Book Panel with tabs (desktop only) */}
        <div
          className="hidden xl:flex"
          style={{
            width: 260,
            flexShrink: 0,
            flexDirection: "column",
            background: "#fff",
            borderRight: "1px solid #ebedf1",
            overflow: "hidden",
          }}
        >
          {/* Tab header */}
          <div style={{ display: "flex", borderBottom: "1px solid #ebedf1", flexShrink: 0 }}>
            <button
              onClick={() => setLeftTab("book")}
              style={{
                ...tabBtn(leftTab === "book"),
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
              }}
            >
              {b} Book
            </button>
            <button
              onClick={() => setLeftTab("all")}
              style={{
                ...tabBtn(leftTab === "all"),
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
              }}
            >
              <List style={{ width: 12, height: 12 }} />
              All Books
            </button>
          </div>
          <div style={{ flex: 1, overflow: "hidden" }}>
            {leftTab === "book" ? (
              <OrderBookPanel symbol={symbol} />
            ) : (
              <AllOrderBooksPanel
                selectedSymbol={symbol}
                onSymbolSelect={handleSymbolSelect}
              />
            )}
          </div>
        </div>

        {/* Center: Chart + bottom */}
        <div style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          background: "#fff",
          minWidth: 0,
        }}>
          {/* Chart */}
          <div style={{ flex: 1, minHeight: 200, padding: 2 }}>
            <PriceChartPanel symbol={symbol} marketPrice={mp} />
          </div>

          {/* Bottom panel */}
          <div style={{ flexShrink: 0, borderTop: "1px solid #ebedf1" }}>
            <div style={{ display: "flex", borderBottom: "1px solid #f0f1f3" }}>
              <button onClick={() => setBottomTab("orders")} style={tabBtn(bottomTab === "orders")}>
                Open Orders
              </button>
              <button onClick={() => setBottomTab("trades")} style={tabBtn(bottomTab === "trades")}>
                Trades
              </button>
            </div>
            <div style={{ maxHeight: 160, overflowY: "auto" }}>
              {bottomTab === "orders" ? (
                <OpenOrdersPanel symbol={symbol} />
              ) : (
                <TradesPanel symbol={symbol} />
              )}
            </div>
          </div>
        </div>

        {/* Right panel: Form + Book tabs (desktop) */}
        <div
          className="hidden lg:flex"
          style={{
            width: 240,
            flexShrink: 0,
            flexDirection: "column",
            background: "#fff",
            borderLeft: "1px solid #ebedf1",
            overflow: "hidden",
          }}
        >
          {/* Tab header */}
          <div style={{ display: "flex", borderBottom: "1px solid #ebedf1", flexShrink: 0 }}>
            <button onClick={() => setRightTab("form")} style={{ ...tabBtn(rightTab === "form"), flex: 1 }}>
              Order
            </button>
            <button
              onClick={() => setRightTab("book")}
              className="xl:hidden"
              style={{ ...tabBtn(rightTab === "book"), flex: 1 }}
            >
              Book
            </button>
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: rightTab === "form" ? 10 : 0 }}>
            {rightTab === "form" ? (
              <OrderFormPanel symbol={symbol} marketPrice={mp} />
            ) : (
              <OrderBookPanel symbol={symbol} />
            )}
          </div>
        </div>
      </div>

      {/* ── Mobile bottom: compact form ── */}
      <div
        className="lg:hidden"
        style={{
          background: "#fff",
          borderTop: "1px solid #ebedf1",
          padding: 10,
          flexShrink: 0,
        }}
      >
        <OrderFormPanel symbol={symbol} marketPrice={mp} />
      </div>
    </div>
  );
}