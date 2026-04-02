import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getErrorMessage } from "@/lib/helpers";
import toast from "react-hot-toast";
import type {
  BalanceDto, TransactionDto, HoldingDto, OrderDto,
  MarketPriceDto, OrderBookDto, OrderBooksDto, TradeDto, NotificationDto,
  PlaceOrderRequest,
} from "@/types";

// Safely extract an array from API response
function toArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.items)) return obj.items;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.$values)) return obj.$values;
    if (Array.isArray(obj.results)) return obj.results;
    if (Array.isArray(obj.value)) return obj.value;
    if (Array.isArray(obj.records)) return obj.records;
    if (Array.isArray(obj.trades)) return obj.trades;
    if ("id" in obj) return [data as T];
  }
  return [];
}

// ── Account ──
export function useBalance() {
  return useQuery<BalanceDto>({
    queryKey: ["balance"],
    queryFn: async () => (await api.get("/api/accounts/balance")).data,
    refetchInterval: 12000,
  });
}

export function useTransactions() {
  return useQuery<TransactionDto[]>({
    queryKey: ["transactions"],
    queryFn: async () => {
      const res = await api.get("/api/accounts/transactions");
      return toArray<TransactionDto>(res.data);
    },
  });
}

export function useDeposit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (amount: number) => api.post("/api/accounts/deposit", { amount }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["balance"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
      toast.success("Deposit successful");
    },
    onError: (e: Error) => toast.error(getErrorMessage(e)),
  });
}

export function useWithdraw() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (amount: number) => api.post("/api/accounts/withdraw", { amount }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["balance"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
      toast.success("Withdrawal successful");
    },
    onError: (e: Error) => toast.error(getErrorMessage(e)),
  });
}

// ── Portfolio ──
export function usePortfolio() {
  return useQuery<HoldingDto[]>({
    queryKey: ["portfolio"],
    queryFn: async () => {
      const res = await api.get("/api/portfolio");
      return toArray<HoldingDto>(res.data);
    },
    refetchInterval: 12000,
  });
}

export function useHolding(symbol: string) {
  return useQuery<HoldingDto | null>({
    queryKey: ["holding", symbol],
    queryFn: async () => {
      try {
        return (await api.get(`/api/portfolio/${symbol}`)).data;
      } catch {
        return null;
      }
    },
    enabled: !!symbol,
  });
}

export function useCreditAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { userId: string; symbol: string; quantity: number; price: number; tradeId?: string | null }) =>
      api.post("/api/portfolio/admin/credit", p),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["portfolio"] });
      toast.success("Asset credited");
    },
    onError: (e: Error) => toast.error(getErrorMessage(e)),
  });
}

// ── Orders ──
export function useOrders(filter?: "open") {
  return useQuery<OrderDto[]>({
    queryKey: ["orders", filter ?? "all"],
    queryFn: async () => {
      const url = filter === "open" ? "/api/orders/open" : "/api/orders";
      const res = await api.get(url);
      return toArray<OrderDto>(res.data);
    },
    refetchInterval: 8000,
  });
}

export function usePlaceOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (o: PlaceOrderRequest) => api.post("/api/orders", o),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["balance"] });
      qc.invalidateQueries({ queryKey: ["portfolio"] });
      qc.invalidateQueries({ queryKey: ["orderbooks"] });
      toast.success("Order placed");
    },
    onError: (e: Error) => toast.error(getErrorMessage(e)),
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/orders/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["balance"] });
      qc.invalidateQueries({ queryKey: ["portfolio"] });
      qc.invalidateQueries({ queryKey: ["orderbooks"] });
      toast.success("Order cancelled");
    },
    onError: (e: Error) => toast.error(getErrorMessage(e)),
  });
}

// ── Market - Order Books ──

// Get all order books
export function useAllOrderBooks(depth: number = 20) {
  return useQuery<OrderBooksDto>({
    queryKey: ["orderbooks", "all", depth],
    queryFn: async () => {
      const res = await api.get(`/api/market/orderbook?depth=${depth}`);
      return res.data;
    },
    refetchInterval: 3000,
  });
}

// Get single order book
export function useOrderBook(symbol: string, depth: number = 20) {
  return useQuery<OrderBookDto | null>({
    queryKey: ["orderbook", symbol, depth],
    queryFn: async () => {
      try {
        const res = await api.get(`/api/market/orderbook/${symbol}?depth=${depth}`);
        return res.data;
      } catch {
        return null;
      }
    },
    enabled: !!symbol,
    refetchInterval: 3000,
  });
}

// Unified hook - can fetch all or specific symbol
export function useOrderBooks(symbol?: string, depth: number = 20) {
  return useQuery<OrderBooksDto>({
    queryKey: ["orderbooks", symbol ?? "all", depth],
    queryFn: async () => {
      const url = symbol
        ? `/api/market/orderbook/${symbol}?depth=${depth}`
        : `/api/market/orderbook?depth=${depth}`;

      const res = await api.get(url);

      // Handle single OrderBookDto vs OrderBooksDto response
      if (symbol && res.data && !res.data.orderBooks) {
        return { orderBooks: [res.data] };
      }

      return res.data;
    },
    refetchInterval: 3000,
  });
}

// ── Market - Prices (Derived from Order Books) ──

// Helper to derive price from order book
function orderBookToMarketPrice(ob: OrderBookDto): MarketPriceDto {
  const bestBid = ob.bids?.[0]?.price ?? 0;
  const bestAsk = ob.asks?.[0]?.price ?? 0;
  const lastPrice = bestAsk || bestBid || 0;

  return {
    symbol: ob.symbol,
    lastPrice,
    high24h: 0,
    low24h: 0,
    volume24h: 0,
    change24h: 0,
    changePercent24h: 0,
    lastTradeAt: null,
  };
}

// Get all market prices (derived from order books)
export function useMarketPrices() {
  return useQuery<MarketPriceDto[]>({
    queryKey: ["prices"],
    queryFn: async () => {
      const res = await api.get("/api/market/orderbook?depth=1");
      const orderBooks: OrderBookDto[] = res.data?.orderBooks || [];
      return orderBooks.map(orderBookToMarketPrice);
    },
    refetchInterval: 8000,
  });
}

// Get single market price (derived from order book)
export function useMarketPrice(symbol: string) {
  return useQuery<MarketPriceDto | undefined>({
    queryKey: ["price", symbol],
    queryFn: async () => {
      try {
        const res = await api.get(`/api/market/orderbook/${symbol}?depth=1`);
        const ob: OrderBookDto = res.data;
        if (!ob) return undefined;
        return orderBookToMarketPrice(ob);
      } catch {
        return undefined;
      }
    },
    enabled: !!symbol,
    refetchInterval: 4000,
  });
}

// ── Market - Trades ──

// Get all recent trades
export function useAllRecentTrades(count: number = 50) {
  return useQuery<TradeDto[]>({
    queryKey: ["trades", "all", count],
    queryFn: async () => {
      const res = await api.get(`/api/market/trades?count=${count}`);
      return toArray<TradeDto>(res.data);
    },
    refetchInterval: 5000,
  });
}

// Get recent trades for specific symbol
export function useRecentTrades(symbol: string, count: number = 50) {
  return useQuery<TradeDto[]>({
    queryKey: ["trades", symbol, count],
    queryFn: async () => {
      try {
        const res = await api.get(`/api/market/trades/${symbol}?count=${count}`);
        return toArray<TradeDto>(res.data);
      } catch {
        return [];
      }
    },
    enabled: !!symbol,
    refetchInterval: 5000,
  });
}

// Get current user's trades
export function useMyTrades(page: number = 1, size: number = 50, symbol?: string) {
  return useQuery<TradeDto[]>({
    queryKey: ["myTrades", symbol ?? "all", page, size],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        size: size.toString(),
      });
      if (symbol) {
        params.append("symbol", symbol);
      }
      const res = await api.get(`/api/market/trades/my?${params.toString()}`);
      return toArray<TradeDto>(res.data);
    },
    refetchInterval: 10000,
  });
}

// ── Notifications ──
export function useNotifications() {
  return useQuery<NotificationDto[]>({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await api.get("/api/notifications");
      return toArray<NotificationDto>(res.data);
    },
    refetchInterval: 20000,
  });
}