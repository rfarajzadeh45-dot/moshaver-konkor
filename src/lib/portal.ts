import { z } from "zod";
import { toGregorian } from "jalaali-js";
import { fromFa } from "@/lib/academic";

export type AppointmentStatus = "pending" | "awaiting_time" | "approved" | "rejected" | "cancelled";
export type MessageKind = "text" | "image" | "video" | "audio" | "file";

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  grade: string;
  goal: string;
  counselor_plan: string;
  created_at: string;
  updated_at: string;
};

export type Appointment = {
  id: string;
  student_id: string;
  service_slug: string;
  topic: string;
  grade: string;
  mode: string;
  requested_slot: string;
  note: string;
  status: AppointmentStatus;
  scheduled_at: string | null;
  duration_minutes: number;
  meeting_url: string | null;
  telegram_chat_id: number | null;
  telegram_message_id: number | null;
  created_at: string;
  updated_at: string;
};

export type ChatMessage = {
  id: string;
  student_id: string;
  sender_id: string;
  body: string;
  kind: MessageKind;
  attachment_path: string | null;
  attachment_name: string | null;
  created_at: string;
};

export const profileInput = z.object({
  full_name: z.string().trim().max(80),
  phone: z.string().trim().max(30),
  grade: z.string().trim().max(60),
  goal: z.string().trim().max(1000),
});

export const adminProfileInput = profileInput.extend({
  id: z.string().uuid(),
  counselor_plan: z.string().trim().max(12000),
});

export const bookingInput = z.object({
  serviceSlug: z.string().trim().min(1).max(80),
  topic: z.string().trim().min(1).max(100),
  grade: z.string().trim().min(1).max(60),
  slot: z.string().trim().min(1).max(200),
  note: z.string().trim().max(500),
  name: z.string().trim().max(80),
  mode: z.string().trim().max(30),
});

export const appointmentUpdateInput = z.object({
  id: z.string().uuid(),
  status: z.enum(["pending", "awaiting_time", "approved", "rejected", "cancelled"]),
  scheduledAt: z.string().nullable(),
  meetingUrl: z.string().trim().max(500).nullable(),
  durationMinutes: z.number().int().min(15).max(240),
}).superRefine((value, ctx) => {
  if (value.scheduledAt && Number.isNaN(new Date(value.scheduledAt).getTime())) {
    ctx.addIssue({ code: "custom", message: "زمان جلسه معتبر نیست" });
  }
  if (value.status === "approved" && !value.scheduledAt) {
    ctx.addIssue({ code: "custom", message: "برای تأیید نوبت، زمان جلسه لازم است" });
  }
  if (value.meetingUrl && !value.meetingUrl.startsWith("https://")) {
    ctx.addIssue({ code: "custom", message: "لینک جلسه باید با https شروع شود" });
  }
});

export const messageInput = z.object({
  studentId: z.string().uuid(),
  body: z.string().trim().max(4000),
  kind: z.enum(["text", "image", "video", "audio", "file"]),
  attachmentPath: z.string().max(500).nullable(),
  attachmentName: z.string().max(200).nullable(),
}).superRefine((value, ctx) => {
  if (!value.body && !value.attachmentPath) {
    ctx.addIssue({ code: "custom", message: "پیام خالی است" });
  }
  if (value.attachmentPath && !value.attachmentPath.startsWith(`${value.studentId}/`)) {
    ctx.addIssue({ code: "custom", message: "مسیر فایل معتبر نیست" });
  }
});

/** The external room opens 15 minutes early and stays available 15 minutes after it ends. */
export function canJoinMeeting(scheduledAt: string, durationMinutes: number, now = new Date()): boolean {
  const start = new Date(scheduledAt).getTime();
  if (!Number.isFinite(start)) return false;
  const current = now.getTime();
  return current >= start - 15 * 60_000 && current <= start + (durationMinutes + 15) * 60_000;
}

export function countdownParts(scheduledAt: string, now = new Date()) {
  const remaining = Math.max(0, new Date(scheduledAt).getTime() - now.getTime());
  const totalSeconds = Math.floor(remaining / 1000);
  return {
    expired: remaining <= 0,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

/** Accepts 2026-12-12 18:30 or a Jalali date such as 1405/09/22 18:30, in Tehran time. */
export function parseCounselorDateTime(raw: string, now = new Date()): string | null {
  const normalized = fromFa(raw.trim()).replace(/[T،]/g, " ").replace(/\s+/g, " ");
  const match = normalized.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2}) (\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  if (hour > 23 || minute > 59) return null;
  const gregorian = year > 1700
    ? { gy: year, gm: month, gd: day }
    : toGregorian(year, month, day);
  const utc = Date.UTC(gregorian.gy, gregorian.gm - 1, gregorian.gd, hour, minute) - 210 * 60_000;
  const date = new Date(utc);
  const check = new Date(utc + 210 * 60_000);
  if (
    check.getUTCFullYear() !== gregorian.gy ||
    check.getUTCMonth() + 1 !== gregorian.gm ||
    check.getUTCDate() !== gregorian.gd ||
    check.getUTCHours() !== hour ||
    check.getUTCMinutes() !== minute ||
    date <= now
  ) return null;
  return date.toISOString();
}
