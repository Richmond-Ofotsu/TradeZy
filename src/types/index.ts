export interface ProfileDto {
  id: string;
  email: string;
  fullName: string;
  joinedAt: string;
}

export interface BalanceDto {
  balance: number;
  lockedBalance: number;
  availableBalance: number;
  currency: string;
}

export interface TransactionDto {
  id: string;
  type: string;
  amount: number;
  balanceAfter: number;
  referenceId: string | null;
  description: string;
  createdAt: string;
}

export interface HoldingDto {
  symbol: string;
  quantity: number;
  lockedQuantity: number;
  availableQuantity: number;
  averageBuyPrice: number;
}

export interface OrderDto {
  id: string;
  userId: string;
  symbol: string;
  side: "Buy" | "Sell";
  price: number;
  quantity: number;
  filledQuantity: number;
  remainingQuantity: number;
  status: "Pending" | "PartiallyFilled" | "Filled" | "Cancelled";
  createdAt: string;
  updatedAt: string;
}

export interface PlaceOrderRequest {
  symbol: string;
  side: string;
  price: number;
  quantity: number;
}

export interface MarketPriceDto {
  symbol: string;
  lastPrice: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  change24h: number;
  changePercent24h: number;
  lastTradeAt: string | null;
}

export interface OrderBookLevel {
  price: number;
  quantity: number;
  orderCount: number;  // Add this

}

export interface OrderBookDto {
  symbol: string;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
}
export interface OrderBooksDto {
  orderBooks: OrderBookDto[];
}

export interface TradeDto {
  id: string;
  symbol: string;
  buyOrderId: string;
  sellOrderId: string;
  buyerId: string;
  sellerId: string;
  price: number;
  quantity: number;
  total: number;
  createdAt: string;
}

export interface NotificationDto {
  id: string;
  userId: string;
  type: string;
  channel: string;
  message: string;
  status: string;
  createdAt: string;
}