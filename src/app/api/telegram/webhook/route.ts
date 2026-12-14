import { NextResponse } from "next/server";
import { getTelegramBot, getAllowlistedChatIds } from "@/lib/telegram";

export async function POST(request: Request) {
  const secret = request.headers.get("x-telegram-bot-api-secret-token");
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;

  if (expected && secret !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const update = await request.json();
    const message = update?.message;
    const chatId = message?.chat?.id ? String(message.chat.id) : null;
    const text = typeof message?.text === "string" ? message.text.trim() : "";

    if (!chatId) {
      return NextResponse.json({ ok: true });
    }

    const bot = getTelegramBot();
    const allowlist = getAllowlistedChatIds();
    const allowed = allowlist.length === 0 || allowlist.includes(chatId);

    if (!allowed) {
      await bot.api.sendMessage(
        chatId,
        "Lotcue: this chat is not on the allowlist yet.",
      );
      return NextResponse.json({ ok: true });
    }

    if (text === "/start" || text === "/help") {
      await bot.api.sendMessage(
        chatId,
        [
          "Lotcue bot is online.",
          "",
          "Commands:",
          "/start — confirm access",
          "/id — show this chat id (add it to TELEGRAM_ALLOWLIST)",
          "",
          "Signals are pushed automatically when the MT4 scanner fires.",
        ].join("\n"),
      );
    } else if (text === "/id") {
      await bot.api.sendMessage(chatId, `Your chat id: ${chatId}`);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
