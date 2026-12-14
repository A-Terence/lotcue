import { z } from "zod";
import type { CreateSignalInput, Signal } from "@/lib/types";

export const createSignalSchema = z.object({
  symbol: z.string().min(3).max(20),
  timeframe: z.string().min(1).max(10),
  direction: z.enum(["buy", "sell"]),
  entry_low: z.number().finite(),
  entry_high: z.number().finite(),
  stop_loss: z.number().finite(),
  take_profit: z.number().finite(),
  reason: z.string().min(3).max(500),
  strategy: z.string().min(1).max(64).optional(),
  expires_at: z.string().datetime().optional(),
  source: z.string().min(1).max(64).optional(),
});

export function defaultExpiryIso(hours = 4) {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

export function normalizeCreateSignal(
  input: z.infer<typeof createSignalSchema>,
): CreateSignalInput {
  const entryLow = Math.min(input.entry_low, input.entry_high);
  const entryHigh = Math.max(input.entry_low, input.entry_high);

  return {
    symbol: input.symbol.toUpperCase(),
    timeframe: input.timeframe.toUpperCase(),
    direction: input.direction,
    entry_low: entryLow,
    entry_high: entryHigh,
    stop_loss: input.stop_loss,
    take_profit: input.take_profit,
    reason: input.reason.trim(),
    strategy: input.strategy ?? "ema_pullback_v1",
    expires_at: input.expires_at ?? defaultExpiryIso(4),
    source: input.source ?? "mt4_scanner",
  };
}

/** Grade an open signal from a latest mid price. */
export function gradeSignalFromPrice(signal: Signal, mid: number) {
  if (signal.status !== "open") {
    return signal.status;
  }

  if (new Date(signal.expires_at).getTime() <= Date.now()) {
    return "expired" as const;
  }

  if (signal.direction === "buy") {
    if (mid >= signal.take_profit) return "hit_tp" as const;
    if (mid <= signal.stop_loss) return "hit_sl" as const;
  } else {
    if (mid <= signal.take_profit) return "hit_tp" as const;
    if (mid >= signal.stop_loss) return "hit_sl" as const;
  }

  return "open" as const;
}
