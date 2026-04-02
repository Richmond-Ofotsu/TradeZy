import { AxiosError } from "axios";

// ── Error extraction ──
export function getErrorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    const d = err.response?.data;
    if (typeof d === "string" && d.length > 0 && d.length < 300) return d;
    if (d && typeof d === "object") {
      const o = d as Record<string, unknown>;
      if (typeof o.detail === "string") return o.detail;
      if (typeof o.message === "string") return o.message;
      if (typeof o.title === "string") return o.title;
    }
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong";
}

// ── Formatters ──
export function usd(v: number, decimals = 2): string {
  return v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function qty(v: number, decimals = 6): string {
  return v.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export function pct(v: number): string {
  return `${v >= 0 ? "+" : ""}${v.toFixed(2)}%`;
}

export function fmtDate(s: string): string {
  return new Date(s).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function timeAgo(s: string | Date): string {
  const sec = Math.floor((Date.now() - new Date(s).getTime()) / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  return `${Math.floor(hr / 24)}d`;
}

// ── Symbol helpers ──
export function baseAsset(symbol: string): string {
  return symbol.replace(/USD[T]?$/i, "").toUpperCase();
}

const COIN_ICONS: Record<string, string> = {
  BTC: "₿",
  ETH: "Ξ",
  SOL: "◎",
  ADA: "₳",
  DOT: "●",
  AVAX: "▲",
  MATIC: "⬡",
  LINK: "⬢",
  XRP: "✕",
  DOGE: "Ð",
};

export function coinIcon(symbol: string): string {
  return COIN_ICONS[baseAsset(symbol)] ?? "◆";
}

const COIN_COLORS: Record<string, string> = {
  BTC: "#f7931a",
  ETH: "#627eea",
  SOL: "#9945ff",
  ADA: "#0033ad",
  DOT: "#e6007a",
  AVAX: "#e84142",
  MATIC: "#8247e5",
  LINK: "#2a5ada",
  XRP: "#23292f",
  DOGE: "#c2a633",
  USDT: "#26a17b",
  USDC: "#2775ca",
};

export function coinColor(symbol: string): string {
  return COIN_COLORS[baseAsset(symbol)] ?? "#3884ff";
}

// ── Tailwind helper ──
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}