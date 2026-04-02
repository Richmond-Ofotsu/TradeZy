import { useState } from "react";
import { useAllOrderBooks } from "@/hooks/useApi";
import { useNavigate } from "react-router-dom";
import { usd, qty, baseAsset, coinIcon, coinColor } from "@/lib/helpers";
import type { OrderBookDto } from "@/types";

interface Props {
  selectedSymbol?: string;
  onSymbolSelect?: (symbol: string) => void;
}

export default function AllOrderBooksPanel({ selectedSymbol, onSymbolSelect }: Props) {
  const [filter, setFilter] = useState<string>("");
  const { data, isLoading } = useAllOrderBooks(20);
  const nav = useNavigate();

  if (isLoading) {
    return (
      <div style={{ padding: 20, textAlign: "center", color: "#9ca3af", fontSize: 12 }}>
        Loading order books...
      </div>
    );
  }

  const orderBooks = data?.orderBooks ?? [];

  const filtered = filter
    ? orderBooks.filter(ob => ob.symbol.toLowerCase().includes(filter.toLowerCase()))
    : orderBooks;

  const handleSelect = (symbol: string) => {
    if (onSymbolSelect) {
      onSymbolSelect(symbol);
    } else {
      nav(`/trade/${symbol}`);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      {/* Search/Filter */}
      <div style={{ padding: 8, borderBottom: "1px solid #ebedf1", flexShrink: 0 }}>
        <input
          type="text"
          placeholder="Filter by symbol..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{
            width: "100%",
            padding: "6px 10px",
            fontSize: 11,
            border: "1px solid #e5e7eb",
            borderRadius: 5,
            outline: "none",
          }}
        />
      </div>

      {/* Order Books List */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 20, textAlign: "center", color: "#9ca3af", fontSize: 12 }}>
            {orderBooks.length === 0 ? "No order books available" : "No matches found"}
          </div>
        ) : (
          filtered.map((ob) => (
            <OrderBookCard
              key={ob.symbol}
              orderBook={ob}
              isSelected={ob.symbol === selectedSymbol}
              onSelect={() => handleSelect(ob.symbol)}
            />
          ))
        )}
      </div>
    </div>
  );
}

interface OrderBookCardProps {
  orderBook: OrderBookDto;
  isSelected: boolean;
  onSelect: () => void;
}

function OrderBookCard({ orderBook, isSelected, onSelect }: OrderBookCardProps) {
  const { symbol, bids, asks } = orderBook;
  const b = baseAsset(symbol);

  const bestBid = bids[0];
  const bestAsk = asks[0];
  const spread = bestAsk && bestBid ? bestAsk.price - bestBid.price : 0;
  const spreadPct = bestBid && spread ? (spread / bestBid.price) * 100 : 0;

  const totalBidQty = bids.reduce((sum, l) => sum + l.quantity, 0);
  const totalAskQty = asks.reduce((sum, l) => sum + l.quantity, 0);
  const totalBidOrders = bids.reduce((sum, l) => sum + l.orderCount, 0);
  const totalAskOrders = asks.reduce((sum, l) => sum + l.orderCount, 0);

  return (
    <div
      onClick={onSelect}
      style={{
        padding: 10,
        borderBottom: "1px solid #f0f1f3",
        cursor: "pointer",
        background: isSelected ? "#f0f7ff" : "transparent",
        transition: "background 0.15s",
      }}
      onMouseEnter={(e) => {
        if (!isSelected) e.currentTarget.style.background = "#f9fafb";
      }}
      onMouseLeave={(e) => {
        if (!isSelected) e.currentTarget.style.background = "transparent";
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 5,
            background: coinColor(symbol),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontWeight: 700,
            fontSize: 9,
          }}
        >
          {coinIcon(symbol)}
        </div>
        <span style={{ fontWeight: 600, fontSize: 12 }}>{b}/USD</span>
        {(bestBid || bestAsk) && (
          <span style={{ marginLeft: "auto", fontSize: 10, color: "#9ca3af" }}>
            Spread: {usd(spread)} ({spreadPct.toFixed(2)}%)
          </span>
        )}
      </div>

      {/* Mini Book */}
      <div style={{ display: "flex", gap: 8, fontSize: 10 }}>
        {/* Bids */}
        <div style={{ flex: 1 }}>
          <div style={{ color: "#9ca3af", marginBottom: 4, fontWeight: 600 }}>
            BIDS ({totalBidOrders})
          </div>
          {bids.length === 0 ? (
            <div style={{ color: "#d1d5db", fontSize: 9 }}>No bids</div>
          ) : (
            bids.slice(0, 3).map((level, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", color: "#16a34a" }}>
                <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{usd(level.price)}</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{qty(level.quantity, 4)}</span>
              </div>
            ))
          )}
          {bids.length > 0 && (
            <div style={{ color: "#9ca3af", fontSize: 9, marginTop: 2 }}>
              Total: {qty(totalBidQty, 2)}
            </div>
          )}
        </div>

        {/* Asks */}
        <div style={{ flex: 1 }}>
          <div style={{ color: "#9ca3af", marginBottom: 4, fontWeight: 600 }}>
            ASKS ({totalAskOrders})
          </div>
          {asks.length === 0 ? (
            <div style={{ color: "#d1d5db", fontSize: 9 }}>No asks</div>
          ) : (
            asks.slice(0, 3).map((level, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", color: "#dc2626" }}>
                <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{usd(level.price)}</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{qty(level.quantity, 4)}</span>
              </div>
            ))
          )}
          {asks.length > 0 && (
            <div style={{ color: "#9ca3af", fontSize: 9, marginTop: 2 }}>
              Total: {qty(totalAskQty, 2)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}