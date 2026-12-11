import { z } from "zod";
import { services } from "@/data/services";

export const guideGrades = [
  "هفتم",
  "هشتم",
  "نهم",
  "دهم",
  "یازدهم",
  "دوازدهم",
  "کنکوری یا فارغ‌التحصیل",
] as const;

export const guideFields = [
  "ریاضی",
  "تجربی",
  "انسانی",
  "هنر",
  "زبان",
  "فنی و کاردانش",
  "هنوز مشخص نیست",
] as const;

export const guideInputSchema = z.object({
  grade: z.string().trim().min(2).max(40),
  field: z.string().trim().min(2).max(40),
  weeklyHours: z.string().trim().max(10),
  situation: z.string().trim().min(10, "لطفاً شرایط تحصیلی را کمی کامل‌تر بنویسید.").max(800),
  goal: z.string().trim().min(3, "هدف کنکور یا تحصیلی را بنویسید.").max(300),
});

export type GuideInput = z.infer<typeof guideInputSchema>;
export type ServiceRecommendation = {
  slug: string;
  reason: string;
  firstStep: string;
};
export type RecommendationResult = {
  source: "ai" | "local";
  summary: string;
  recommendations: ServiceRecommendation[];
  notice: string;
};

const keywordScores: Record<string, string[]> = {
  "academic-counseling": ["کنکور", "برنامه", "معدل", "رتبه", "پیشرفت", "آزمون", "مدیریت زمان", "مطالعه"],
  "study-methods": ["روش مطالعه", "مرور", "حفظ", "یادگیری", "تست", "اشتباه", "یادآوری", "تمرکز"],
  "academic-guidance": ["انتخاب رشته", "هدایت", "شاخه", "مسیر", "دانشگاه", "رشته دانشگاه", "پایه نهم"],
  "talent-discovery": ["استعداد", "علاقه", "نقاط قوت", "توانایی", "خودشناسی"],
  parents: ["والدین", "خانواده", "مادر", "پدر", "فرزند"],
  "growth-courses": ["دوره", "مهارت", "کارگاه", "سازمان", "مدرسه"],
  "business-coaching": ["کسب و کار", "کسب‌وکار", "کارآفرینی", "شغل", "کوچینگ"],
};

function normalize(value: string) {
  return value.replaceAll("ي", "ی").replaceAll("ك", "ک").toLowerCase();
}

export function localServiceRecommendation(input: GuideInput): RecommendationResult {
  const text = normalize(`${input.grade} ${input.field} ${input.situation} ${input.goal}`);
  const ranked = services
    .map((service, index) => {
      const keywords = keywordScores[service.slug] ?? [];
      const score = keywords.reduce((total, keyword) => total + (text.includes(normalize(keyword)) ? 3 : 0), service.slug === "academic-counseling" ? 1 : 0);
      return { service, score, index };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 3);

  return {
    source: "local",
    summary: "بر اساس واژه‌ها و اهدافی که نوشته‌اید، این سه خدمت برای شروع گفتگو نزدیک‌تر به شرایط شما هستند.",
    recommendations: ranked.map(({ service }) => ({
      slug: service.slug,
      reason: service.tagline,
      firstStep: service.outcomes[0] ?? "گفتگوی اولیه با مشاور",
    })),
    notice: "این نتیجه یک راهنمای اولیه است، نه ارزیابی روان‌شناختی یا تضمین قبولی.",
  };
}
