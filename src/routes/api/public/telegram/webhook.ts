import { createFileRoute } from "@tanstack/react-router";
import { createHash, timingSafeEqual } from "crypto";
import { z } from "zod";
import { parseCounselorDateTime } from "@/lib/portal";
import { telegramCall, type TelegramCredentials } from "@/lib/telegram-api";

const updateSchema = z.object({
  update_id: z.number(),
  message: z.object({
    message_id: z.number(),
    text: z.string().optional(),
    chat: z.object({ id: z.number() }),
  }).passthrough().optional(),
  callback_query: z.object({
    id: z.string(),
    data: z.string().optional(),
    message: z.object({
      message_id: z.number(),
      text: z.string().optional(),
      chat: z.object({ id: z.number() }),
    }).passthrough().optional(),
  }).passthrough().optional(),
}).passthrough();

function secretMatches(actual: string, expected: string) {
  const left = Buffer.from(actual);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

function tehranTime(iso: string) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date(iso));
}

export const Route = createFileRoute("/api/public/telegram/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const connectionKey = process.env["TELEGRAM_API_KEY"];
        const lovableKey = process.env["LOVABLE_API_KEY"];
        if (!connectionKey || !lovableKey) return new Response("Unavailable", { status: 503 });
        const expected = createHash("sha256").update(`telegram-webhook:${connectionKey}`).digest("base64url");
        if (!secretMatches(request.headers.get("X-Telegram-Bot-Api-Secret-Token") ?? "", expected)) {
          return new Response("Unauthorized", { status: 401 });
        }
        const credentials: TelegramCredentials = { lovableKey, connectionKey };
        let update: z.infer<typeof updateSchema>;
        try {
          update = updateSchema.parse(await request.json());
        } catch {
          return Response.json({ ok: true, ignored: true });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        try {
          if (update.message?.text) {
            const chatId = update.message.chat.id;
            const text = update.message.text.trim();
            if (text.startsWith("/start")) {
              const code = text.replace(/^\/start(@\w+)?\s*/i, "").trim().toUpperCase();
              const { data: setup } = await supabaseAdmin.from("app_settings").select("value").eq("key", "telegram_setup_code").maybeSingle();
              if (code && setup?.value && code === setup.value.toUpperCase()) {
                await supabaseAdmin.from("app_settings").upsert({ key: "counselor_telegram_chat_id", value: String(chatId) });
                await supabaseAdmin.from("app_settings").upsert({ key: "telegram_setup_code", value: "" });
                await telegramCall(credentials, "sendMessage", {
                  chat_id: chatId,
                  text: "بات با موفقیت به پنل مدیریت وصل شد. درخواست‌های نوبت از این پس همین‌جا می‌رسند.",
                });
              } else {
                await telegramCall(credentials, "sendMessage", {
                  chat_id: chatId,
                  text: "برای اتصال، ابتدا در پنل مدیریت سایت «ساخت کد اتصال تلگرام» را بزنید و سپس /start CODE را همین‌جا بفرستید.",
                });
              }
              return Response.json({ ok: true });
            }

            const { data: connection } = await supabaseAdmin.from("app_settings").select("value").eq("key", "counselor_telegram_chat_id").maybeSingle();
            if (connection?.value !== String(chatId)) return Response.json({ ok: true, ignored: true });
            const { data: appointment } = await supabaseAdmin.from("appointments").select("*").eq("status", "awaiting_time").eq("telegram_chat_id", chatId).order("updated_at", { ascending: false }).limit(1).maybeSingle();
            if (!appointment) {
              await telegramCall(credentials, "sendMessage", { chat_id: chatId, text: "درخواستی در انتظار زمان‌بندی نیست." });
              return Response.json({ ok: true });
            }
            const scheduledAt = parseCounselorDateTime(text);
            if (!scheduledAt) {
              await telegramCall(credentials, "sendMessage", {
                chat_id: chatId,
                text: "زمان معتبر یا در آینده وارد کنید؛ نمونه: 2026-12-12 18:30 یا 1405/09/22 18:30",
              });
              return Response.json({ ok: true });
            }
            await supabaseAdmin.from("appointments").update({ status: "approved", scheduled_at: scheduledAt }).eq("id", appointment.id).eq("status", "awaiting_time");
            await telegramCall(credentials, "sendMessage", {
              chat_id: chatId,
              text: `زمان جلسه برای ${appointment.topic} ثبت شد:\n${tehranTime(scheduledAt)}\nوضعیت در حساب کاربر به «تأیید شده» تغییر کرد.`,
            });
            return Response.json({ ok: true });
          }

          const callback = update.callback_query;
          if (callback?.data && callback.message) {
            const chatId = callback.message.chat.id;
            const { data: connection } = await supabaseAdmin.from("app_settings").select("value").eq("key", "counselor_telegram_chat_id").maybeSingle();
            if (connection?.value !== String(chatId)) {
              await telegramCall(credentials, "answerCallbackQuery", { callback_query_id: callback.id, text: "این گفتگو به پنل وصل نیست" });
              return Response.json({ ok: true });
            }
            const match = callback.data.match(/^([ar]):([0-9a-f-]{36})$/i);
            if (!match) return Response.json({ ok: true, ignored: true });
            const action = match[1];
            const id = match[2]!;
            const { data: appointment } = await supabaseAdmin.from("appointments").select("*").eq("id", id).maybeSingle();
            if (!appointment || appointment.status !== "pending") {
              await telegramCall(credentials, "answerCallbackQuery", { callback_query_id: callback.id, text: "این درخواست قبلاً بررسی شده است" });
              return Response.json({ ok: true });
            }
            if (action === "r") {
              await supabaseAdmin.from("appointments").update({ status: "rejected" }).eq("id", id).eq("status", "pending");
              await telegramCall(credentials, "answerCallbackQuery", { callback_query_id: callback.id, text: "درخواست رد شد" });
              await telegramCall(credentials, "editMessageText", {
                chat_id: chatId,
                message_id: callback.message.message_id,
                text: `${callback.message.text ?? "درخواست نوبت"}\n\nوضعیت: رد شد ✕`,
              });
            } else {
              await supabaseAdmin.from("appointments").update({ status: "awaiting_time" }).eq("id", id).eq("status", "pending");
              await telegramCall(credentials, "answerCallbackQuery", { callback_query_id: callback.id, text: "حالا زمان جلسه را وارد کنید" });
              await telegramCall(credentials, "editMessageText", {
                chat_id: chatId,
                message_id: callback.message.message_id,
                text: `${callback.message.text ?? "درخواست نوبت"}\n\nوضعیت: در انتظار زمان جلسه ✓`,
              });
              await telegramCall(credentials, "sendMessage", {
                chat_id: chatId,
                text: "تاریخ و ساعت جلسه را بنویسید؛ نمونه:\n2026-12-12 18:30\nیا به شمسی:\n1405/09/22 18:30",
                reply_markup: { force_reply: true, selective: true },
              });
            }
          }
          return Response.json({ ok: true });
        } catch (error) {
          console.error(error);
          return Response.json({ ok: false }, { status: 500 });
        }
      },
    },
  },
});
