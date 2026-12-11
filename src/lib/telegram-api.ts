export type TelegramCredentials = {
  lovableKey: string;
  connectionKey: string;
};

export type TelegramResult = {
  message_id?: number;
  [key: string]: unknown;
};

/** Server callers pass credentials read inside their own request handler. */
export async function telegramCall(
  credentials: TelegramCredentials,
  method: "sendMessage" | "answerCallbackQuery" | "editMessageText",
  payload: Record<string, unknown>,
): Promise<TelegramResult> {
  const response = await fetch(`https://connector-gateway.lovable.dev/telegram/${method}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${credentials.lovableKey}`,
      "X-Connection-Api-Key": credentials.connectionKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const body = await response.text();
  if (!response.ok) {
    console.error(`Telegram ${method} failed [${response.status}]: ${body}`);
    throw new Error(`ارسال به تلگرام با خطای ${response.status} ناموفق شد`);
  }
  const parsed = JSON.parse(body) as { ok?: boolean; description?: string; result?: TelegramResult };
  if (!parsed.ok) {
    console.error(`Telegram ${method} rejected: ${parsed.description ?? "unknown"}`);
    throw new Error(parsed.description ?? "تلگرام درخواست را نپذیرفت");
  }
  return parsed.result ?? {};
}

export function appointmentKeyboard(id: string) {
  return {
    inline_keyboard: [[
      { text: "✓ تأیید درخواست", callback_data: `a:${id}` },
      { text: "✕ رد درخواست", callback_data: `r:${id}` },
    ]],
  };
}
