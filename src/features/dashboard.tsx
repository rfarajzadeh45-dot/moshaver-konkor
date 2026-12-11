import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarCheck, ExternalLink, ShieldCheck, Video } from "lucide-react";
import { getPortalData, updateMyProfile } from "@/lib/portal.functions";
import { canJoinMeeting, countdownParts, type Appointment, type Profile } from "@/lib/portal";
import { jalali, toFa } from "@/lib/academic";
import { Card, PageShell, Pill } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { ChatBox } from "@/components/chat-box";
import { SignOutButton } from "@/components/sign-out-button";

const statusLabels = {
  pending: "در انتظار بررسی مشاور",
  awaiting_time: "تأیید اولیه؛ در انتظار زمان قطعی",
  approved: "تأیید شده",
  rejected: "تأیید نشد",
  cancelled: "لغو شده",
} as const;

function Countdown({ value }: { value: string }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const parts = countdownParts(value, now);
  if (parts.expired) return <p className="font-bold text-primary">زمان شروع جلسه رسیده است</p>;
  return (
    <div className="my-4 grid grid-cols-4 gap-2 text-center" aria-label="شمارش معکوس جلسه">
      {[["روز", parts.days], ["ساعت", parts.hours], ["دقیقه", parts.minutes], ["ثانیه", parts.seconds]].map(([label, number]) => (
        <div key={label} className="rounded-2xl bg-secondary p-3"><strong className="block text-2xl text-primary">{toFa(String(number).padStart(2, "0"))}</strong><span className="text-xs text-muted-foreground">{label}</span></div>
      ))}
    </div>
  );
}

function AppointmentCard({ appointment, now }: { appointment: Appointment; now: Date }) {
  const joinable = appointment.status === "approved" && appointment.scheduled_at && appointment.meeting_url && canJoinMeeting(appointment.scheduled_at, appointment.duration_minutes, now);
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg">{appointment.topic}</h3>
        <Pill>{statusLabels[appointment.status]}</Pill>
      </div>
      <p className="mt-4 text-sm leading-7 text-muted-foreground">زمان پیشنهادی: {appointment.requested_slot}{appointment.mode ? ` · ${appointment.mode}` : ""}</p>
      {appointment.scheduled_at && (
        <div className="mt-5">
          <p className="font-bold">زمان قطعی: {jalali(appointment.scheduled_at, true)}</p>
          <Countdown value={appointment.scheduled_at} />
        </div>
      )}
      {joinable && appointment.meeting_url && (
        <Button asChild size="lg" className="mt-3 min-h-16 w-full text-lg"><a href={appointment.meeting_url} target="_blank" rel="noreferrer"><Video /> ورود به جلسه <ExternalLink /></a></Button>
      )}
      {appointment.status === "approved" && !appointment.meeting_url && <p className="mt-4 text-sm text-muted-foreground">لینک جلسه هنوز از سمت مشاور ثبت نشده است.</p>}
      {appointment.status === "approved" && appointment.meeting_url && !joinable && <p className="text-xs text-muted-foreground">دکمه ورود از ۱۵ دقیقه قبل از جلسه فعال می‌شود.</p>}
    </Card>
  );
}

export function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [userId, setUserId] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [form, setForm] = useState({ full_name: "", phone: "", grade: "", goal: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const load = useCallback(async () => {
    try {
      const data = await getPortalData();
      setProfile(data.profile);
      setAppointments(data.appointments);
      setUserId(data.userId);
      setIsAdmin(data.isAdmin);
      setError("");
    } catch {
      setError("اطلاعات حساب بارگذاری نشد؛ اتصال را بررسی و دوباره تلاش کنید.");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!profile) return;
    setForm({ full_name: profile.full_name, phone: profile.phone, grade: profile.grade, goal: profile.goal });
  }, [profile?.id]); // Only initialize when the account changes; refresh must not overwrite typing.
  useEffect(() => {
    const timer = window.setInterval(() => { setNow(new Date()); void load(); }, 30000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function saveProfile() {
    setBusy(true);
    setMessage("");
    try {
      const updated = await updateMyProfile({ data: form });
      setProfile(updated);
      setMessage("مشخصات ذخیره شد.");
    } catch {
      setError("ذخیره مشخصات انجام نشد.");
    } finally {
      setBusy(false);
    }
  }

  if (!profile) return <PageShell title="حساب من"><Card>{error || "در حال دریافت اطلاعات…"}</Card></PageShell>;
  return (
    <PageShell title={`سلام ${profile.full_name || "همراه عزیز"}`} subtitle="نوبت‌ها، برنامه مشاور و گفتگوی خصوصی شما در این صفحه است.">
      <div className="mb-6 flex flex-wrap gap-2">
        {isAdmin && <Button asChild><Link to="/admin"><ShieldCheck /> ورود به پنل مدیریت</Link></Button>}
        <SignOutButton className="border border-border" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-5 text-xl">مشخصات من</h2>
          <div className="space-y-4">
            <div><label htmlFor="profile-name">نام و نام خانوادگی</label><input id="profile-name" maxLength={80} value={form.full_name} onChange={(event) => setForm({ ...form, full_name: event.target.value })} /></div>
            <div><label htmlFor="profile-phone">شماره تماس</label><input id="profile-phone" dir="ltr" maxLength={30} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></div>
            <div><label htmlFor="profile-grade">پایه / نقش</label><input id="profile-grade" maxLength={60} value={form.grade} onChange={(event) => setForm({ ...form, grade: event.target.value })} /></div>
            <div><label htmlFor="profile-goal">هدف تحصیلی و شرایط کنکور</label><textarea id="profile-goal" rows={4} maxLength={1000} value={form.goal} onChange={(event) => setForm({ ...form, goal: event.target.value })} /></div>
            <Button onClick={() => void saveProfile()} disabled={busy}>{busy ? "در حال ذخیره…" : "ذخیره مشخصات"}</Button>
            {message && <p role="status" className="text-sm text-primary">{message}</p>}
          </div>
        </Card>
        <Card>
          <h2 className="mb-5 text-xl">برنامه‌ای که مشاور برای من نوشته</h2>
          {profile.counselor_plan ? <p className="whitespace-pre-wrap text-sm leading-8">{profile.counselor_plan}</p> : <p className="text-sm leading-8 text-muted-foreground">هنوز برنامه‌ای ثبت نشده است. پس از گفتگو، برنامه شما اینجا نمایش داده می‌شود.</p>}
          <Button asChild className="mt-6"><Link to="/book"><CalendarCheck /> رزرو نوبت تازه</Link></Button>
        </Card>
      </div>
      <section className="mt-10">
        <h2 className="mb-5 text-2xl">نوبت‌های من</h2>
        {!appointments.length && <Card><p className="text-muted-foreground">هنوز درخواست نوبتی ثبت نکرده‌اید.</p></Card>}
        <div className="grid gap-5">{appointments.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} now={now} />)}</div>
      </section>
      <section className="mt-10">
        <h2 className="mb-5 text-2xl">گفتگو با مشاور</h2>
        <Card><ChatBox studentId={userId} currentUserId={userId} /></Card>
      </section>
      {error && <p role="alert" className="mt-5 text-sm text-primary">{error}</p>}
    </PageShell>
  );
}
