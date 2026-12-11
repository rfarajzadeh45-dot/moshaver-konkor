import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, KeyRound, Mail, UserRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth-context";
import { Card, PageShell, Pill } from "@/components/brand";
import { Button } from "@/components/ui/button";

export function AuthPage() {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() }, emailRedirectTo: window.location.origin },
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setMessage("ایمیل تأیید برایتان ارسال شد. ابتدا لینک داخل ایمیل را باز کنید و سپس وارد شوید.");
        } else {
          await navigate({ to: "/dashboard" });
        }
      } else if (mode === "signin") {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (signInError) throw signInError;
        await navigate({ to: "/dashboard" });
      } else {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) throw resetError;
        setMessage("لینک بازیابی رمز به ایمیل شما ارسال شد.");
      }
    } catch (caught) {
      const text = caught instanceof Error ? caught.message : "";
      setError(text.includes("Invalid login") ? "ایمیل یا رمز عبور درست نیست." : text.includes("already registered") ? "این ایمیل قبلاً ثبت شده است؛ وارد شوید." : "عملیات انجام نشد. اطلاعات را بررسی و دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }

  if (ready && user) {
    return (
      <PageShell title="حساب شما فعال است" subtitle={user.email ?? ""}>
        <Card className="mx-auto max-w-xl text-center">
          <UserRound className="mx-auto mb-4 size-10 text-primary" />
          <p className="mb-6 leading-8">شما وارد حساب خود هستید و می‌توانید نوبت‌ها، برنامه و گفتگوها را ببینید.</p>
          <Button asChild size="lg"><Link to="/dashboard">رفتن به حساب من <ArrowLeft /></Link></Button>
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell
      title={mode === "signup" ? "ساخت حساب" : mode === "forgot" ? "بازیابی رمز عبور" : "ورود به حساب"}
      subtitle="برای رزرو پیگیری‌شونده، دیدن زمان قطعی و گفتگوی خصوصی با مشاور وارد شوید."
    >
      <Card className="mx-auto max-w-xl">
        <Pill>دو حساب نخست سایت، دسترسی مدیریت می‌گیرند</Pill>
        <form className="mt-7 space-y-5" onSubmit={submit}>
          {mode === "signup" && (
            <div>
              <label htmlFor="auth-name">نام و نام خانوادگی</label>
              <input id="auth-name" value={fullName} onChange={(event) => setFullName(event.target.value)} maxLength={80} required autoComplete="name" />
            </div>
          )}
          <div>
            <label htmlFor="auth-email">ایمیل</label>
            <input id="auth-email" dir="ltr" type="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={200} required autoComplete="email" />
          </div>
          {mode !== "forgot" && (
            <div>
              <label htmlFor="auth-password">رمز عبور</label>
              <input id="auth-password" dir="ltr" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required autoComplete={mode === "signup" ? "new-password" : "current-password"} />
              <p className="mt-2 text-xs text-muted-foreground">حداقل ۸ نویسه</p>
            </div>
          )}
          {error && <p role="alert" className="text-sm text-primary">{error}</p>}
          {message && <p role="status" className="rounded-2xl bg-secondary p-4 text-sm leading-7">{message}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? "کمی صبر کنید…" : mode === "signup" ? <><UserRound /> ثبت‌نام</> : mode === "forgot" ? <><Mail /> ارسال لینک بازیابی</> : <><KeyRound /> ورود</>}
          </Button>
        </form>
        <div className="mt-6 flex flex-wrap justify-center gap-2 border-t border-border pt-5 text-sm">
          {mode !== "signin" && <Button variant="ghost" onClick={() => { setMode("signin"); setError(""); setMessage(""); }}>ورود</Button>}
          {mode !== "signup" && <Button variant="ghost" onClick={() => { setMode("signup"); setError(""); setMessage(""); }}>ثبت‌نام</Button>}
          {mode !== "forgot" && <Button variant="link" onClick={() => { setMode("forgot"); setError(""); setMessage(""); }}>رمزم را فراموش کرده‌ام</Button>}
        </div>
      </Card>
    </PageShell>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!window.location.hash.includes("type=recovery")) {
      setError("لینک بازیابی معتبر نیست؛ از ایمیل، لینک تازه بگیرید.");
      return;
    }
    if (password !== repeat) {
      setError("تکرار رمز عبور یکسان نیست.");
      return;
    }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError("تغییر رمز انجام نشد؛ لینک ممکن است منقضی شده باشد.");
      return;
    }
    await navigate({ to: "/dashboard" });
  }

  return (
    <PageShell title="انتخاب رمز تازه" subtitle="رمز تازه حداقل ۸ نویسه داشته باشد.">
      <Card className="mx-auto max-w-xl">
        <form className="space-y-5" onSubmit={submit}>
          <div><label htmlFor="new-password">رمز تازه</label><input id="new-password" dir="ltr" type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" /></div>
          <div><label htmlFor="repeat-password">تکرار رمز تازه</label><input id="repeat-password" dir="ltr" type="password" minLength={8} required value={repeat} onChange={(event) => setRepeat(event.target.value)} autoComplete="new-password" /></div>
          {error && <p role="alert" className="text-sm text-primary">{error}</p>}
          <Button type="submit" className="w-full" disabled={busy}>{busy ? "در حال ذخیره…" : "ذخیره رمز و ورود"}</Button>
        </form>
      </Card>
    </PageShell>
  );
}
