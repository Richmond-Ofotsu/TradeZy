import { create } from "zustand";

interface PriceUpdate {
  symbol: string;
  price: number;
  high24h: number;
  low24h: number;
  volume24h: number;
}

interface RTState {
  prices: Record<string, PriceUpdate>;
  updatePrice: (u: PriceUpdate) => void;
}

export const useRealtimeStore = create<RTState>((set) => ({
  prices: {},
  updatePrice: (u) => set((s) => ({ prices: { ...s.prices, [u.symbol]: u } })),
}));