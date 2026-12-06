import { describe, it, expect } from "vitest";
import { percent, whatsappPhone, nextSlots, calendarText } from "@/lib/academic";
import { quizzes, talentQuiz } from "@/data/compass";
import { decodeShare, encodeShare } from "@/features/compass";
import { timerDurations } from "@/features/planner";
import { services } from "@/data/services";
describe("Academic rules", () => {
  it("uses the requested three-to-one negative mark formula", () => {
    expect(percent(6, 3, 10)).toBe(50);
    expect(percent(0, 3, 10)).toBe(-10);
    expect(percent(0, 0, 10)).toBe(0);
  });
  it("converts the configured Iranian phone for WhatsApp", () => {
    expect(whatsappPhone("0914 830 0070")).toBe("989148300070");
  });
  it("generates eight slots using Tehran UTC+03:30 and excludes occupied slots", () => {
    const slots = nextSlots(
      [{ weekday: 6, start: "16:00", end: "20:30", slotMinutes: 30 }],
      new Date("2026-12-05T09:00:00Z"),
      ["2026-12-05T12:30:00Z"],
      [],
    );
    expect(slots).toHaveLength(8);
    expect(slots[0]).toBe("2026-12-05T13:00:00.000Z");
  });
  it("does not invent office hours", () => {
    expect(nextSlots([], new Date("2026-12-05T09:00:00Z"), [], [])).toEqual([]);
  });
  it("exports Tehran 16:00 as UTC 12:30", () => {
    expect(calendarText("2026-12-05T16:00:00+03:30", "note")).toContain("DTSTART:20261205T123000Z");
  });
  it("provides 24 interest questions, four per type", () => {
    const q = quizzes.find((q) => q.id === "interest");
    expect(q?.questions).toHaveLength(24);
    for (const type of ["R", "I", "A", "S", "E", "C"])
      expect(q?.questions.filter((q) => q.dimension === type)).toHaveLength(4);
  });
  it("provides the requested questionnaire lengths", () => {
    expect(quizzes.find((q) => q.id === "habits")?.questions).toHaveLength(12);
    expect(quizzes.find((q) => q.id === "strategy")?.questions).toHaveLength(10);
    expect(quizzes.find((q) => q.id === "stress")?.questions).toHaveLength(8);
  });
  it("provides 18 talent questions, three per area", () => {
    expect(talentQuiz.questions).toHaveLength(18);
    for (const key of Object.keys(talentQuiz.dimensions))
      expect(talentQuiz.questions.filter((q) => q.dimension === key)).toHaveLength(3);
  });
  it("keeps share codes nameless and validates scores", () => {
    const payload = {
      v: 1 as const,
      grade: "دوازدهم",
      quiz: "interest",
      scores: { R: 50, I: 50, A: 50, S: 50, E: 50, C: 50 },
      date: "2026-12-05T12:00:00.000Z",
    };
    expect(decodeShare(encodeShare(payload))).toEqual(payload);
    expect(
      decodeShare(encodeShare({ ...payload, scores: { ...payload.scores, R: 101 } })),
    ).toBeNull();
    expect(decodeShare("HM1-invalid")).toBeNull();
  });
  it("provides both requested Pomodoro presets", () => {
    expect(timerDurations.short).toEqual({ focus: 25, rest: 5 });
    expect(timerDurations.long).toEqual({ focus: 50, rest: 10 });
  });
  it("preserves the seven-service order", () => {
    expect(services.map((s) => s.slug)).toEqual([
      "academic-counseling",
      "study-methods",
      "academic-guidance",
      "talent-discovery",
      "parents",
      "growth-courses",
      "business-coaching",
    ]);
  });
});
