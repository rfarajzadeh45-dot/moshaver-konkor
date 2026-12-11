import { useCallback, useEffect, useRef, useState } from "react";
import { File as FileIcon, Mic, Paperclip, RefreshCw, Send, Square } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getAttachmentUrl, getChatMessages, sendChatMessage } from "@/lib/portal.functions";
import type { ChatMessage, MessageKind } from "@/lib/portal";
import { jalali } from "@/lib/academic";
import { Button } from "@/components/ui/button";

function kindFor(file: File): MessageKind {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("audio/")) return "audio";
  return "file";
}

function Attachment({ message }: { message: ChatMessage }) {
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    if (!message.attachment_path) return;
    void getAttachmentUrl({ data: { path: message.attachment_path } }).then((result) => {
      if (active) setUrl(result.url);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [message.attachment_path]);
  if (!message.attachment_path) return null;
  if (failed) return <p className="mt-2 text-xs">فایل باز نشد؛ صفحه را تازه‌سازی کنید.</p>;
  if (!url) return <p className="mt-2 text-xs text-muted-foreground">در حال آماده‌سازی فایل…</p>;
  const name = message.attachment_name ?? "پیوست";
  if (message.kind === "image") return <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={name} className="mt-3 max-h-80 rounded-2xl object-contain" /></a>;
  if (message.kind === "video") return <video src={url} controls className="mt-3 max-h-80 w-full rounded-2xl" />;
  if (message.kind === "audio") return <audio src={url} controls className="mt-3 w-full" />;
  return <a href={url} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-2 text-sm underline"><FileIcon className="size-4" />{name}</a>;
}

export function ChatBox({ studentId, currentUserId }: { studentId: string; currentUserId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      setMessages(await getChatMessages({ data: { studentId } }));
      setError("");
    } catch {
      setError("گفتگو بارگذاری نشد؛ اتصال را بررسی کنید.");
    }
  }, [studentId]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 15000);
    return () => window.clearInterval(timer);
  }, [load]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ block: "nearest" }); }, [messages.length]);

  async function send() {
    if ((!body.trim() && !file) || busy) return;
    setBusy(true);
    setError("");
    try {
      let attachmentPath: string | null = null;
      let kind: MessageKind = "text";
      if (file) {
        if (file.size > 50 * 1024 * 1024) throw new Error("حجم فایل باید کمتر از ۵۰ مگابایت باشد.");
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-80);
        attachmentPath = `${studentId}/${crypto.randomUUID()}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from("student-messages").upload(attachmentPath, file, { contentType: file.type || "application/octet-stream", upsert: false });
        if (uploadError) throw new Error("بارگذاری فایل انجام نشد.");
        kind = kindFor(file);
      }
      const message = await sendChatMessage({ data: {
        studentId,
        body: body.trim(),
        kind,
        attachmentPath,
        attachmentName: file?.name ?? null,
      } });
      setMessages((current) => [...current, message]);
      setBody("");
      setFile(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "ارسال پیام انجام نشد.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleRecording() {
    if (recording) {
      recorderRef.current?.stop();
      setRecording(false);
      return;
    }
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setFile(new File([blob], `voice-${Date.now()}.webm`, { type: blob.type }));
        stream.getTracks().forEach((track) => track.stop());
      };
      recorder.start();
      setRecording(true);
    } catch {
      setError("دسترسی به میکروفون داده نشد.");
    }
  }

  return (
    <div className="flex min-h-[420px] flex-col">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">گفتگوی خصوصی؛ پیام‌ها هر ۱۵ ثانیه به‌روز می‌شوند.</p>
        <Button variant="ghost" size="icon" aria-label="تازه‌سازی گفتگو" onClick={() => void load()}><RefreshCw /></Button>
      </div>
      <div className="max-h-[520px] min-h-56 flex-1 space-y-3 overflow-y-auto rounded-2xl bg-secondary/50 p-3" aria-live="polite">
        {!messages.length && <p className="p-8 text-center text-sm text-muted-foreground">هنوز پیامی ثبت نشده است.</p>}
        {messages.map((message) => {
          const own = message.sender_id === currentUserId;
          return (
            <div key={message.id} className={`max-w-[88%] rounded-2xl border border-border p-3 ${own ? "ms-auto bg-primary text-primary-foreground" : "me-auto bg-card"}`}>
              {message.body && <p className="whitespace-pre-wrap break-words text-sm leading-7">{message.body}</p>}
              <Attachment message={message} />
              <time className="mt-2 block text-[10px] opacity-70">{jalali(message.created_at, true)}</time>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      {file && <div className="mt-3 flex items-center justify-between rounded-xl bg-secondary px-3 py-2 text-xs"><span className="truncate">{file.name}</span><Button variant="ghost" size="sm" onClick={() => setFile(null)}>حذف پیوست</Button></div>}
      {error && <p role="alert" className="mt-3 text-sm text-primary">{error}</p>}
      <div className="mt-3 flex items-end gap-2">
        <label className="sr-only" htmlFor={`message-${studentId}`}>متن پیام</label>
        <textarea id={`message-${studentId}`} rows={2} maxLength={4000} value={body} onChange={(event) => setBody(event.target.value)} placeholder="پیام بنویسید…" onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(); } }} />
        <input id={`file-${studentId}`} type="file" className="hidden" accept="image/*,video/*,audio/*,application/pdf" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
        <Button asChild variant="outline" size="icon" title="پیوست"><label htmlFor={`file-${studentId}`} aria-label="انتخاب عکس، ویدیو یا فایل" className="mb-0 cursor-pointer"><Paperclip /></label></Button>
        <Button variant={recording ? "default" : "outline"} size="icon" aria-label={recording ? "پایان ضبط صدا" : "ضبط پیام صوتی"} onClick={() => void toggleRecording()}>{recording ? <Square /> : <Mic />}</Button>
        <Button size="icon" aria-label="ارسال پیام" disabled={busy || (!body.trim() && !file)} onClick={() => void send()}><Send /></Button>
      </div>
    </div>
  );
}
