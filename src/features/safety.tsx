import { useState } from "react";
import { ShieldCheck, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { PageShell, Card, HelpBlock, ContactBar } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { storage } from "@/lib/storage";
import { siteConfig } from "@/config/siteConfig";
export function PrivacyPage() {
  const [error, setError] = useState("");
  return (
    <PageShell title="حریم خصوصی و رازداری" subtitle="اطلاعات شما، در اختیار شماست.">
      <div className="max-w-3xl space-y-6">
        <Card>
          <ShieldCheck className="mb-5 size-10 text-primary" />
          <p className="leading-9">{siteConfig.privacy}</p>
          <h2 className="mb-3 mt-7 text-xl">اشتراک‌گذاری اختیاری است</h2>
          <p className="text-sm leading-8 text-muted-foreground">
            کد همراه فقط پایه، نتیجه پرسش‌نامه و تاریخ را در خود دارد؛ نام یا یادداشت خصوصی در آن
            نیست. پیام رزرو تنها وقتی از راه تماس انتخابی شما ارسال شود، به دست مشاور می‌رسد.
            پیوندهای بیرونی تابع سیاست حریم خصوصی همان سرویس هستند.
          </p>
          <h2 className="mb-3 mt-7 text-xl">راهنمای هوشمند انتخاب خدمت</h2>
          <p className="text-sm leading-8 text-muted-foreground">
            در این بخش فقط پایه، رشته و متن شرایط و هدف تحصیلی برای تولید پیشنهاد استفاده می‌شود.
            نام، شماره تماس یا یادداشت خصوصی وارد نکنید. فرم ذخیره نمی‌شود و پیشنهاد آن جای قضاوت
            مشاور یا ارزیابی تخصصی را نمی‌گیرد.
          </p>
          <h2 className="mb-3 mt-7 text-xl">این دستگاه مشترک است؟</h2>
          <p className="text-sm leading-8 text-muted-foreground">
            پس از پایان، داده‌ها را پاک کنید. پاک کردن داده‌های مرورگر نیز پاسخ‌ها و برنامه شما را
            حذف می‌کند؛ بازیابی بدون نسخه پشتیبان ممکن نیست.
          </p>
        </Card>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline">
              <Trash2 />
              پاک کردن همه داده‌های من
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent dir="rtl">
            <AlertDialogHeader>
              <AlertDialogTitle>همه داده‌های این سایت پاک شود؟</AlertDialogTitle>
              <AlertDialogDescription>
                پاسخ‌ها، برنامه، یادداشت‌ها، درخواست نوبت و تنظیمات از این مرورگر حذف می‌شوند. این
                کار قابل بازگشت نیست.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>انصراف</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (storage.clearAll()) window.location.reload();
                  else
                    setError(
                      "مرورگر اجازه پاک کردن را نداد؛ از تنظیمات مرورگر، داده‌های این سایت را پاک کنید.",
                    );
                }}
              >
                پاک کردن
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        {error && <p role="alert">{error}</p>}
      </div>
    </PageShell>
  );
}
export function HelpPage() {
  return (
    <PageShell
      title="کمک فوری و همراهی"
      subtitle="اگر احساس می‌کنید تنها ماندن برای شما امن نیست، همین حالا از یک فرد قابل اعتماد کمک بگیرید."
    >
      <div className="space-y-7">
        <HelpBlock />
        <Card>
          <h2 className="mb-4 text-xl">شما لازم نیست این لحظه را تنها بگذرانید</h2>
          <p className="leading-9">
            با مشاور مدرسه یا یک فرد مورد اعتماد صحبت کنید. اگر خطر فوری یا نیاز پزشکی وجود دارد، با
            اورژانس پزشکی تماس بگیرید. این سایت جایگزین کمک فوری یا خدمات حرفه‌ای نیست.
          </p>
        </Card>
        <ContactBar />
      </div>
    </PageShell>
  );
}
