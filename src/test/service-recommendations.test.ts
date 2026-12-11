import { describe, expect, it } from "vitest";
import { guideInputSchema, localServiceRecommendation } from "@/lib/service-recommendations";

const base = {
  grade: "دوازدهم",
  field: "تجربی",
  weeklyHours: "۳۰",
  situation: "در آزمون‌های آزمایشی شرکت می‌کنم و برای پیشرفت تلاش می‌کنم.",
  goal: "بهبود نتیجه کنکور",
};

describe("Service recommendation rules", () => {
  it("prioritizes academic guidance for an explicit major-selection goal", () => {
    const input = guideInputSchema.parse({ ...base, goal: "انتخاب رشته دانشگاه و شناخت مسیر" });
    const result = localServiceRecommendation(input);
    expect(result.recommendations[0]?.slug).toBe("academic-guidance");
  });

  it("prioritizes study methods when the student names review and recall problems", () => {
    const input = guideInputSchema.parse({
      ...base,
      situation: "زیاد مطالعه می‌کنم اما در مرور و یادآوری مطالب مشکل دارم.",
      goal: "بهبود روش مطالعه برای کنکور",
    });
    const result = localServiceRecommendation(input);
    expect(result.recommendations[0]?.slug).toBe("study-methods");
  });

  it("rejects a short academic-situation entry before any model call", () => {
    expect(guideInputSchema.safeParse({ ...base, situation: "کم" }).success).toBe(false);
  });
});
