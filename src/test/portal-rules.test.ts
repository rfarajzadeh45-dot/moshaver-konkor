import { describe, expect, it } from "vitest";
import { appointmentUpdateInput, canJoinMeeting, countdownParts, messageInput, parseCounselorDateTime } from "@/lib/portal";

const start = "2026-12-12T15:00:00.000Z";

describe("meeting access", () => {
  it("opens the external room 15 minutes before the scheduled start", () => {
    expect(canJoinMeeting(start, 60, new Date("2026-12-12T14:45:00.000Z"))).toBe(true);
    expect(canJoinMeeting(start, 60, new Date("2026-12-12T14:44:59.000Z"))).toBe(false);
  });

  it("keeps the room available through the session and closes it 15 minutes later", () => {
    expect(canJoinMeeting(start, 60, new Date("2026-12-12T16:15:00.000Z"))).toBe(true);
    expect(canJoinMeeting(start, 60, new Date("2026-12-12T16:15:01.000Z"))).toBe(false);
  });

  it("counts down to the exact scheduled time", () => {
    expect(countdownParts(start, new Date("2026-12-12T13:58:07.000Z"))).toEqual({
      expired: false,
      days: 0,
      hours: 1,
      minutes: 1,
      seconds: 53,
    });
  });
});

describe("private booking and chat rules", () => {
  it("requires a scheduled time before an appointment can be approved", () => {
    expect(appointmentUpdateInput.safeParse({ id: crypto.randomUUID(), status: "approved", scheduledAt: null, meetingUrl: null, durationMinutes: 60 }).success).toBe(false);
  });

  it("rejects an attachment path belonging to another student", () => {
    const studentId = crypto.randomUUID();
    expect(messageInput.safeParse({ studentId, body: "", kind: "image", attachmentPath: `${crypto.randomUUID()}/photo.png`, attachmentName: "photo.png" }).success).toBe(false);
  });
});

describe("counselor Telegram time", () => {
  const now = new Date("2026-12-11T12:00:00.000Z");

  it("accepts a future Gregorian date and time", () => {
    expect(parseCounselorDateTime("2026-12-12 18:30", now)).toBe("2026-12-12T15:00:00.000Z");
  });

  it("accepts a future Jalali date and Persian digits", () => {
    expect(parseCounselorDateTime("۱۴۰۵/۰۹/۲۲ ۱۸:۳۰", now)).toBe("2026-12-13T15:00:00.000Z");
  });

  it("rejects past and malformed times", () => {
    expect(parseCounselorDateTime("2026-12-10 18:30", now)).toBeNull();
    expect(parseCounselorDateTime("فردا عصر", now)).toBeNull();
  });
});
