import { useCallback, useEffect, useState } from "react";
import { Bot, Check, RefreshCw, Save, UserRound } from "lucide-react";
import {
  createTelegramSetupCode,
  getAdminAppointments,
  getAdminUsers,
  getPortalData,
  getTelegramConnection,
  updateAdminAppointment,
  updateAdminProfile,
} from "@/lib/portal.functions";
import type { Appointment, AppointmentStatus, Profile } from "@/lib/portal";
import { jalali } from "@/lib/academic";
import { Card, PageShell, Pill } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { ChatBox } from "@/components/chat-box";

function localInput(iso: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function AppointmentEditor({ appointment, onSaved }: { appointment: Appointment; onSaved: () => Promise<void> }) {
  const [status, setStatus] = useState<AppointmentStatus>(appointment.status);
  const [scheduledAt, setScheduledAt] = useState(localInput(appointment.scheduled_at));
  const [meetingUrl, setMeetingUrl] = useState(appointment.meeting_url ?? "");
  const [duration, setDuration] = useState(appointment.duration_minutes);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setBusy(true);
    setError("");
    try {
      await updateAdminAppointment({ data: {
        id: appointment.id,
        status,
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
        meetingUrl: meetingUrl.trim() || null,
        durationMinutes: duration,
      } });
      await onSaved();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "ذخیره نوبت انجام نشد");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-3xl border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h3>{appointment.topic}</h3><Pill>{appointment.mode || "فرمت هماهنگ می‌شود"}</Pill></div>
      <p className="mt-3 text-sm leading-7 text-muted-foreground">زمان پیشنهادی: {appointment.requested_slot}</p>
      {appointment.note && <p className="mt-2 whitespace-pre-wrap text-sm leading-7">توضیح: {appointment.note}</p>}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div><label htmlFor={`status-${appointment.id}`}>وضعیت</label><select id={`status-${appointment.id}`} value={status} onChange={(event) => setStatus(event.target.value as AppointmentStatus)}><option value="pending">در انتظار بررسی</option><option value="awaiting_time">تأیید اولیه؛ در انتظار زمان</option><option value="approved">تأیید و زمان‌بندی</option><option value="rejected">رد</option><option value="cancelled">لغو</option></select></div>
        <div><label htmlFor={`duration-${appointment.id}`}>مدت جلسه (دقیقه)</label><input id={`duration-${appointment.id}`} type="number" min={15} max={240} value={duration} onChange={(event) => setDuration(Number(event.target.value))} /></div>
        <div><label htmlFor={`time-${appointment.id}`}>زمان قطعی جلسه</label><input id={`time-${appointment.id}`} type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} /></div>
        <div><label htmlFor={`url-${appointment.id}`}>لینک اسکای‌روم یا جلسه آنلاین</label><input id={`url-${appointment.id}`} dir="ltr" type="url" placeholder="https://..." value={meetingUrl} onChange={(event) => setMeetingUrl(event.target.value)} /></div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-primary">{error}</p>}
      <Button className="mt-4" onClick={() => void save()} disabled={busy}><Save />{busy ? "در حال ذخیره…" : "ذخیره نوبت و لینک"}</Button>
      {appointment.scheduled_at && <p className="mt-3 text-xs text-muted-foreground">زمان ثبت‌شده فعلی: {jalali(appointment.scheduled_at, true)}</p>}
    </div>
  );
}

export function AdminPage() {
  const [currentUserId, setCurrentUserId] = useState("");
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [form, setForm] = useState({ full_name: "", phone: "", grade: "", goal: "", counselor_plan: "" });
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [telegram, setTelegram] = useState({ connected: false, botUsername: "ovositebot" });
  const [setupCode, setSetupCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const selected = users.find((user) => user.id === selectedId) ?? null;
  const loadAppointments = useCallback(async () => {
    if (!selectedId) return;
    setAppointments(await getAdminAppointments({ data: { studentId: selectedId } }));
  }, [selectedId]);

  useEffect(() => {
    void (async () => {
      try {
        const portal = await getPortalData();
        setCurrentUserId(portal.userId);
        setAllowed(portal.isAdmin);
        if (!portal.isAdmin) return;
        const [userList, telegramState] = await Promise.all([getAdminUsers(), getTelegramConnection()]);
        setUsers(userList);
        setTelegram(telegramState);
        if (userList[0]) setSelectedId(userList[0].id);
      } catch {
        setError("پنل مدیریت بارگذاری نشد.");
      }
    })();
  }, []);

  useEffect(() => {
    if (!selected) return;
    setForm({ full_name: selected.full_name, phone: selected.phone, grade: selected.grade, goal: selected.goal, counselor_plan: selected.counselor_plan });
    void loadAppointments().catch(() => setError("نوبت‌های این کاربر بارگذاری نشد."));
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function saveUser() {
    if (!selected) return;
    setError("");
    setMessage("");
    try {
      const updated = await updateAdminProfile({ data: { id: selected.id, ...form } });
      setUsers((current) => current.map((user) => user.id === updated.id ? updated : user));
      setMessage("مشخصات و برنامه کاربر ذخیره شد.");
    } catch {
      setError("ذخیره اطلاعات کاربر انجام نشد.");
    }
  }

  async function makeTelegramCode() {
    try {
      const result = await createTelegramSetupCode();
      setSetupCode(result.code);
      setTelegram({ connected: false, botUsername: result.botUsername });
    } catch {
      setError("ساخت کد اتصال انجام نشد.");
    }
  }

  if (allowed === null) return <PageShell title="پنل مدیریت"><Card>{error || "در حال بررسی دسترسی…"}</Card></PageShell>;
  if (!allowed) return <PageShell title="دسترسی محدود است"><Card>این صفحه فقط برای دو حساب مدیر است.</Card></PageShell>;

  return (
    <PageShell title="پنل مدیریت مشاور" subtitle="کاربران، برنامه‌ها، نوبت‌ها، لینک جلسه و گفتگوهای خصوصی">
      <Card className="mb-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><h2 className="flex items-center gap-2 text-xl"><Bot /> اتصال بات تلگرام</h2><p className="mt-2 text-sm text-muted-foreground">{telegram.connected ? "بات وصل است و درخواست‌ها ارسال می‌شوند." : `برای اتصال، کد را در گفتگوی @${telegram.botUsername} بفرستید.`}</p></div>
          <Button variant="outline" onClick={() => void makeTelegramCode()}>ساخت کد اتصال تلگرام</Button>
        </div>
        {setupCode && <div className="mt-5 rounded-2xl bg-secondary p-4"><p className="text-sm">در تلگرام به @{telegram.botUsername} بروید و این متن را بفرستید:</p><code dir="ltr" className="mt-3 block select-all rounded-xl bg-card p-3 text-lg">/start {setupCode}</code><p className="mt-2 text-xs text-muted-foreground">کد یک‌بار مصرف است؛ پس از اتصال، دکمه‌های تأیید و رد همین‌جا فعال می‌شوند.</p></div>}
      </Card>
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-lg">کاربران ({users.length})</h2><Button variant="ghost" size="icon" aria-label="تازه‌سازی نوبت‌ها" onClick={() => void loadAppointments()}><RefreshCw /></Button></div>
          <div className="max-h-[560px] space-y-2 overflow-y-auto">
            {users.map((user) => <button key={user.id} type="button" onClick={() => setSelectedId(user.id)} className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-right ${selectedId === user.id ? "border-primary bg-secondary" : "border-border"}`}><UserRound className="size-5 shrink-0 text-primary" /><span className="min-w-0"><strong className="block truncate text-sm">{user.full_name || "بدون نام"}</strong><span dir="ltr" className="block truncate text-xs text-muted-foreground">{user.email}</span></span></button>)}
          </div>
        </Card>
        <div className="space-y-6">
          {selected && <>
            <Card>
              <h2 className="mb-5 text-xl">پروفایل و برنامه {selected.full_name || "کاربر"}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div><label htmlFor="admin-name">نام</label><input id="admin-name" value={form.full_name} onChange={(event) => setForm({ ...form, full_name: event.target.value })} /></div>
                <div><label htmlFor="admin-phone">تلفن</label><input id="admin-phone" dir="ltr" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></div>
                <div><label htmlFor="admin-grade">پایه / نقش</label><input id="admin-grade" value={form.grade} onChange={(event) => setForm({ ...form, grade: event.target.value })} /></div>
                <div><label htmlFor="admin-goal">هدف تحصیلی</label><input id="admin-goal" value={form.goal} onChange={(event) => setForm({ ...form, goal: event.target.value })} /></div>
              </div>
              <label htmlFor="admin-plan" className="mt-4">برنامه اختصاصی مشاور</label><textarea id="admin-plan" rows={8} maxLength={12000} value={form.counselor_plan} onChange={(event) => setForm({ ...form, counselor_plan: event.target.value })} placeholder="برنامه هفتگی، تمرین‌ها و نکات پیگیری را اینجا بنویسید…" />
              <Button className="mt-4" onClick={() => void saveUser()}><Check /> ذخیره پروفایل و برنامه</Button>
              {message && <p role="status" className="mt-3 text-sm text-primary">{message}</p>}
            </Card>
            <Card><h2 className="mb-5 text-xl">نوبت‌های این کاربر</h2><div className="space-y-4">{appointments.map((appointment) => <AppointmentEditor key={`${appointment.id}-${appointment.updated_at}`} appointment={appointment} onSaved={loadAppointments} />)}{!appointments.length && <p className="text-sm text-muted-foreground">این کاربر هنوز نوبتی ثبت نکرده است.</p>}</div></Card>
            <Card><h2 className="mb-5 text-xl">گفتگوی خصوصی</h2><ChatBox studentId={selected.id} currentUserId={currentUserId} /></Card>
          </>}
        </div>
      </div>
      {error && <p role="alert" className="mt-5 text-sm text-primary">{error}</p>}
    </PageShell>
  );
}
