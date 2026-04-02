import { useMemo, useRef } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";
import type { ValueType, NameType } from "recharts/types/component/DefaultTooltipContent";
import { useRecentTrades } from "@/hooks/useApi";
import { usd } from "@/lib/helpers";
import type { MarketPriceDto } from "@/types";

function generatePlaceholder(basePrice: number, seed: number): { time: string; price: number }[] {
  return Array.from({ length: 30 }, (_, i) => {
    const hash = Math.sin((seed + i) * 2654.435761) * 10000;
    const pseudoRandom = hash - Math.floor(hash);
    return {
      time: `${String(i).padStart(2, "0")}:00`,
      price: basePrice + (Math.sin(i * 0.5) + pseudoRandom * 0.3 - 0.15) * basePrice * 0.005,
    };
  });
}

export default function PriceChartPanel({
  symbol,
  marketPrice,
}: {
  symbol: string;
  marketPrice?: MarketPriceDto;
}) {
  const { data: trades } = useRecentTrades(symbol);

  const seedRef = useRef<Record<string, number>>({});
  if (!seedRef.current[symbol]) {
    let s = 0;
    for (let i = 0; i < symbol.length; i++) {
      s = s + symbol.charCodeAt(i) * (i + 1);
    }
    seedRef.current[symbol] = s;
  }

  const chartData = useMemo(() => {
    if (trades && trades.length > 0) {
      return [...trades].reverse().map((t) => ({
        time: new Date(t.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        price: t.price,
      }));
    }
    const bp = marketPrice?.lastPrice ?? 40000;
    return generatePlaceholder(bp, seedRef.current[symbol]);
  }, [trades, marketPrice, symbol]);

  const up = (marketPrice?.changePercent24h ?? 0) >= 0;
  const lineColor = up ? "#16a34a" : "#dc2626";

  const tooltipFormatter = (value: ValueType, name: NameType): [string, string] => {
    const numVal = typeof value === "number" ? value : parseFloat(String(value ?? "0"));
    return [usd(numVal), String(name ?? "Price")];
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lineColor} stopOpacity={0.08} />
            <stop offset="100%" stopColor={lineColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f1f3" vertical={false} />
        <XAxis dataKey="time" tick={{ fill: "#98a2b3", fontSize: 10 }} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
        <YAxis domain={["auto", "auto"]} tick={{ fill: "#98a2b3", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => usd(v, 0)} width={70} />
        <Tooltip
          contentStyle={{ background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 11, color: "#1a1d26", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
          labelStyle={{ color: "#98a2b3" }}
          formatter={tooltipFormatter}
        />
        <Area type="monotone" dataKey="price" stroke={lineColor} strokeWidth={1.5} fill="url(#cg)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}