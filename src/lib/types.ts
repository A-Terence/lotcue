export type SignalDirection = "buy" | "sell";
export type SignalStatus =
  | "open"
  | "hit_tp"
  | "hit_sl"
  | "expired"
  | "cancelled";

export type Signal = {
  id: string;
  symbol: string;
  timeframe: string;
  direction: SignalDirection;
  entry_low: number;
  entry_high: number;
  stop_loss: number;
  take_profit: number;
  reason: string;
  strategy: string;
  status: SignalStatus;
  expires_at: string;
  created_at: string;
  closed_at: string | null;
  outcome_r: number | null;
  source: string;
};

export type CreateSignalInput = {
  symbol: string;
  timeframe: string;
  direction: SignalDirection;
  entry_low: number;
  entry_high: number;
  stop_loss: number;
  take_profit: number;
  reason: string;
  strategy?: string;
  expires_at?: string;
  source?: string;
};
