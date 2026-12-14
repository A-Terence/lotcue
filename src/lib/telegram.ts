import { Bot } from "grammy";
import type { Signal } from "@/lib/types";

export function getTelegramBot() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    throw new Error("Missing TELEGRAM_BOT_TOKEN");
  }
  return new Bot(token);
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function formatSignalMessage(signal: Signal) {
  const arrow = signal.direction === "buy" ? "BUY" : "SELL";
  return [
    `<b>Lotcue signal</b>`,
    ``,
    `<b>${arrow}</b> <code>${escapeHtml(signal.symbol)}</code> · ${escapeHtml(signal.timeframe)}`,
    `Entry: <code>${signal.entry_low}</code> – <code>${signal.entry_high}</code>`,
    `SL: <code>${signal.stop_loss}</code>`,
    `TP: <code>${signal.take_profit}</code>`,
    `Reason: ${escapeHtml(signal.reason)}`,
    `Expires: <code>${new Date(signal.expires_at).toISOString()}</code>`,
    `ID: <code>${signal.id}</code>`,
  ].join("\n");
}

export function getAllowlistedChatIds() {
  const raw = process.env.TELEGRAM_ALLOWLIST ?? "";
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export async function broadcastSignal(signal: Signal) {
  const chatIds = getAllowlistedChatIds();
  if (!chatIds.length || !process.env.TELEGRAM_BOT_TOKEN) {
    return { sent: 0, skipped: true as const };
  }

  const bot = getTelegramBot();
  const text = formatSignalMessage(signal);
  let sent = 0;

  for (const chatId of chatIds) {
    await bot.api.sendMessage(chatId, text, { parse_mode: "HTML" });
    sent += 1;
  }

  return { sent, skipped: false as const };
}
