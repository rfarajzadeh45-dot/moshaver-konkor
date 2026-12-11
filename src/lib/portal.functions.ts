import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import {
  adminProfileInput,
  appointmentUpdateInput,
  bookingInput,
  messageInput,
  profileInput,
  type Appointment,
  type ChatMessage,
  type Profile,
} from "@/lib/portal";
import { services } from "@/data/services";
import { appointmentKeyboard, telegramCall, type TelegramCredentials } from "@/lib/telegram-api";

type PortalClient = SupabaseClient<Database>;

async function assertAdmin(supabase: PortalClient, userId: string) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || !data) throw new Error("این بخش فقط برای مدیر است");
}

function databaseFailure(error: { message: string } | null): never | void {
  if (error) {
    console.error(error.message);
    throw new Error("ذخیره یا دریافت اطلاعات انجام نشد؛ دوباره تلاش کنید");
  }
}

function telegramCredentials(): TelegramCredentials | null {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["TELEGRAM_API_KEY"];
  return lovableKey && connectionKey ? { lovableKey, connectionKey } : null;
}

export const getPortalData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [profileResult, roleResult, appointmentsResult] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).single(),
      supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
      supabase.from("appointments").select("*").eq("student_id", userId).order("created_at", { ascending: false }).limit(50),
    ]);
    databaseFailure(profileResult.error);
    databaseFailure(appointmentsResult.error);
    return {
      userId,
      isAdmin: Boolean(roleResult.data),
      profile: profileResult.data as Profile,
      appointments: (appointmentsResult.data ?? []) as Appointment[],
    };
  });

export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(profileInput)
  .handler(async ({ data, context }) => {
    const { data: profile, error } = await context.supabase
      .from("profiles")
      .update(data)
      .eq("id", context.userId)
      .select("*")
      .single();
    databaseFailure(error);
    return profile as Profile;
  });

export const createBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(bookingInput)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const selected = services.find((service) => service.slug === data.serviceSlug);
    if (data.serviceSlug !== "other" && !selected) throw new Error("خدمت انتخاب‌شده معتبر نیست");
    const profileResult = await supabase.from("profiles").select("*").eq("id", userId).single();
    databaseFailure(profileResult.error);
    const profile = profileResult.data as Profile;
    const { data: appointment, error } = await supabase
      .from("appointments")
      .insert({
        student_id: userId,
        service_slug: data.serviceSlug,
        topic: data.topic,
        grade: data.grade,
        mode: data.mode,
        requested_slot: data.slot,
        note: data.note,
      })
      .select("*")
      .single();
    databaseFailure(error);
    if (!appointment) throw new Error("درخواست ثبت نشد");
    await supabase.from("profiles").update({
      full_name: data.name || profile.full_name,
      grade: data.grade || profile.grade,
    }).eq("id", userId);

    let warning = "";
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const setting = await supabaseAdmin.from("app_settings").select("value").eq("key", "counselor_telegram_chat_id").maybeSingle();
      const chatId = Number(setting.data?.value ?? "");
      const credentials = telegramCredentials();
      if (!chatId || !credentials) {
        warning = "درخواست ثبت شد، اما ابتدا مدیر باید بات تلگرام را از پنل مدیریت وصل کند.";
      } else {
        const text = [
          "درخواست نوبت جدید",
          `نام: ${data.name || profile.full_name || "ثبت نشده"}`,
          `ایمیل: ${profile.email || "ثبت نشده"}`,
          `تلفن: ${profile.phone || "ثبت نشده"}`,
          `پایه / نقش: ${data.grade || profile.grade || "ثبت نشده"}`,
          `هدف تحصیلی: ${profile.goal || "ثبت نشده"}`,
          `خدمت: ${data.topic}`,
          `فرمت: ${data.mode || "هماهنگ می‌شود"}`,
          `زمان پیشنهادی: ${data.slot}`,
          `توضیح: ${data.note || "ندارد"}`,
          `شناسه درخواست: ${appointment.id}`,
        ].join("\n");
        const sent = await telegramCall(credentials, "sendMessage", {
          chat_id: chatId,
          text,
          reply_markup: appointmentKeyboard(appointment.id),
        });
        await supabaseAdmin.from("appointments").update({
          telegram_chat_id: chatId,
          telegram_message_id: sent.message_id ?? null,
        }).eq("id", appointment.id);
      }
    } catch (telegramError) {
      console.error(telegramError);
      warning = "درخواست در سایت ثبت شد، اما اعلان تلگرام ارسال نشد؛ مدیر آن را در پنل می‌بیند.";
    }
    return { appointment: appointment as Appointment, warning };
  });

export const getAdminUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase.from("profiles").select("*").order("created_at", { ascending: true }).limit(500);
    databaseFailure(error);
    return (data ?? []) as Profile[];
  });

export const updateAdminProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(adminProfileInput)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { id, ...changes } = data;
    const { data: profile, error } = await context.supabase.from("profiles").update(changes).eq("id", id).select("*").single();
    databaseFailure(error);
    return profile as Profile;
  });

export const getAdminAppointments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ studentId: z.string().uuid().nullable() }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    let query = context.supabase.from("appointments").select("*").order("created_at", { ascending: false }).limit(200);
    if (data.studentId) query = query.eq("student_id", data.studentId);
    const { data: appointments, error } = await query;
    databaseFailure(error);
    return (appointments ?? []) as Appointment[];
  });

export const updateAdminAppointment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(appointmentUpdateInput)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: appointment, error } = await context.supabase.from("appointments").update({
      status: data.status,
      scheduled_at: data.status === "approved" ? data.scheduledAt : null,
      meeting_url: data.meetingUrl || null,
      duration_minutes: data.durationMinutes,
    }).eq("id", data.id).select("*").single();
    databaseFailure(error);
    return appointment as Appointment;
  });

export const createTelegramSetupCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const code = crypto.randomUUID().split("-")[0]!.toUpperCase();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("app_settings").upsert({ key: "telegram_setup_code", value: code });
    databaseFailure(error);
    return { code, botUsername: "ovositebot" };
  });

export const getTelegramConnection = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.from("app_settings").select("value").eq("key", "counselor_telegram_chat_id").maybeSingle();
    databaseFailure(error);
    return { connected: Boolean(data?.value), botUsername: "ovositebot" };
  });

export const getChatMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ studentId: z.string().uuid().nullable() }))
  .handler(async ({ data, context }) => {
    const studentId = data.studentId ?? context.userId;
    if (studentId !== context.userId) await assertAdmin(context.supabase, context.userId);
    const { data: messages, error } = await context.supabase.from("messages").select("*").eq("student_id", studentId).order("created_at", { ascending: false }).limit(200);
    databaseFailure(error);
    return ((messages ?? []) as ChatMessage[]).reverse();
  });

export const sendChatMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(messageInput)
  .handler(async ({ data, context }) => {
    if (data.studentId !== context.userId) await assertAdmin(context.supabase, context.userId);
    const { data: message, error } = await context.supabase.from("messages").insert({
      student_id: data.studentId,
      sender_id: context.userId,
      body: data.body,
      kind: data.kind,
      attachment_path: data.attachmentPath,
      attachment_name: data.attachmentName,
    }).select("*").single();
    databaseFailure(error);
    return message as ChatMessage;
  });

export const getAttachmentUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ path: z.string().min(1).max(500) }))
  .handler(async ({ data, context }) => {
    const { data: message, error } = await context.supabase.from("messages").select("id").eq("attachment_path", data.path).limit(1).maybeSingle();
    databaseFailure(error);
    if (!message) throw new Error("به این فایل دسترسی ندارید");
    const { data: signed, error: signError } = await context.supabase.storage.from("student-messages").createSignedUrl(data.path, 120);
    if (signError || !signed?.signedUrl) throw new Error("لینک فایل ساخته نشد");
    return { url: signed.signedUrl };
  });
