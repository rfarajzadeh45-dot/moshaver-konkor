import { useEffect, useRef, useState } from "react";
import { Download, ImagePlus, RotateCcw } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { PageShell, Card, DoodleBackground, PrivacyNote } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { downloadFile } from "@/lib/academic";
type StudioFields = {
  template: string;
  title: string;
  subtitle: string;
  name: string;
  line1: string;
  line2: string;
  line3: string;
  free: string;
};
const initial: StudioFields = {
  template: "A",
  title: "قبولین کنکور ۱۴۰۵",
  subtitle: siteConfig.department,
  name: "نام دانش‌آموز",
  line1: "رتبه …",
  line2: "رشته تحصیلی …",
  line3: "دانشگاه …",
  free: "",
};
const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image"));
    img.src = src;
  });
export function StudioPage() {
  const [fields, setFields] = useState(initial);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const objectUrl = useRef("");
  const [drawing, setDrawing] = useState(false);
  useEffect(
    () => () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    },
    [],
  );
  useEffect(() => {
    let active = true;
    setReady(false);
    const draw = async () => {
      await document.fonts.load("900 64px Vazirmatn");
      await document.fonts.load("400 32px Vazirmatn");
      const c = canvas.current;
      if (!active || !c) return;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      const css = getComputedStyle(document.documentElement);
      const green = css.getPropertyValue("--brand-green").trim();
      const teal = css.getPropertyValue("--brand-teal").trim();
      const yellow = css.getPropertyValue("--signal").trim();
      const white = css.getPropertyValue("--brand-white").trim();
      const w = 1080,
        h = 1920;
      c.width = w;
      c.height = h;
      ctx.fillStyle = green;
      ctx.fillRect(0, 0, w, h);
      ctx.direction = "rtl";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const rounded = (
        x: number,
        y: number,
        width: number,
        height: number,
        radius: number,
        fill: string,
        outline = false,
      ) => {
        ctx.beginPath();
        ctx.roundRect(x, y, width, height, radius);
        ctx.fillStyle = fill;
        ctx.fill();
        if (outline) {
          ctx.strokeStyle = white;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      };
      const text = (
        value: string,
        x: number,
        y: number,
        size: number,
        max: number,
        color = white,
        weight = 900,
      ) => {
        let n = size;
        value = String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)] ?? d);
        ctx.font = `${weight} ${n}px Vazirmatn`;
        while (ctx.measureText(value).width > max && n > 14) {
          n -= 2;
          ctx.font = `${weight} ${n}px Vazirmatn`;
        }
        ctx.fillStyle = color;
        ctx.fillText(value, x, y, max);
      };
      const logo = async (y: number, color: string) => {
        if (siteConfig.logo) {
          try {
            const img = await loadImage(`${import.meta.env.BASE_URL}${siteConfig.logo}`);
            ctx.drawImage(img, w / 2 - 95, y - 50, 190, 100);
            return;
          } catch {
            /* local wordmark fallback */
          }
        }
        text("مجتبی", w / 2, y, 56, 240, color);
      };
      if (fields.template === "A") {
        text(fields.title, w / 2, h * 0.12, 86, w * 0.86);
        text(fields.subtitle, w / 2, h * 0.195, 32, w * 0.84, white, 400);
        rounded(w * 0.145, h * 0.36, w * 0.71, h * 0.5, w * 0.07, teal, true);
        const diameter = w * 0.375,
          centerY = h * 0.366;
        ctx.save();
        ctx.beginPath();
        ctx.arc(w / 2, centerY, diameter / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = teal;
        ctx.fillRect(w / 2 - diameter / 2, centerY - diameter / 2, diameter, diameter);
        if (photo) {
          const scale = Math.max(diameter / photo.width, diameter / photo.height) * zoom;
          ctx.drawImage(
            photo,
            w / 2 - (photo.width * scale) / 2 + offset.x * diameter,
            centerY - (photo.height * scale) / 2 + offset.y * diameter,
            photo.width * scale,
            photo.height * scale,
          );
        } else {
          ctx.strokeStyle = white;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(w / 2, centerY - 35, 44, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(w / 2, centerY + 100, 90, Math.PI, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        ctx.beginPath();
        ctx.arc(w / 2, centerY, diameter / 2, 0, Math.PI * 2);
        ctx.strokeStyle = white;
        ctx.lineWidth = 2;
        ctx.stroke();
        rounded(w * 0.233, h * 0.487, w * 0.534, h * 0.071, 70, yellow);
        text(fields.name, w / 2, h * 0.5225, 55, w * 0.48, green);
        [fields.line1, fields.line2, fields.line3].forEach((line, i) => {
          const top = [0.592, 0.649, 0.706][i] ?? 0.592;
          rounded(w * 0.233, h * top, w * 0.534, h * 0.05, 60, white);
          text(line, w / 2, h * (top + 0.025), 34, w * 0.48, green, 500);
        });
        ctx.beginPath();
        ctx.moveTo(w * 0.34, h * 0.797);
        ctx.lineTo(w * 0.66, h * 0.797);
        ctx.lineTo(w * 0.702, h * 0.86);
        ctx.lineTo(w * 0.298, h * 0.86);
        ctx.closePath();
        ctx.fillStyle = white;
        ctx.fill();
        await logo(h * 0.827, green);
        ctx.direction = "ltr";
        ctx.font = "500 25px Vazirmatn";
        ctx.fillStyle = white;
        ctx.fillText(`◎  ${siteConfig.instagram}`, w * 0.29, h * 0.897, w * 0.43);
        ctx.fillText(`☎  ${siteConfig.phone}`, w * 0.75, h * 0.897, w * 0.38);
      } else {
        const pattern = document.querySelector(".doodle");
        if (pattern) {
          const source =
            getComputedStyle(pattern).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
          if (source) {
            try {
              const image = await loadImage(source);
              const p = ctx.createPattern(image, "repeat");
              if (p) {
                ctx.save();
                ctx.globalAlpha = 0.45;
                ctx.fillStyle = p;
                ctx.fillRect(0, 0, w, h);
                ctx.restore();
              }
            } catch {
              /* plain local background */
            }
          }
        }
        const fade = ctx.createLinearGradient(0, h * 0.4, 0, h);
        fade.addColorStop(0, "transparent");
        fade.addColorStop(1, green);
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, w, h);
        ctx.beginPath();
        ctx.roundRect(w * 0.068, h * 0.062, w * 0.864, h * 0.861, w * 0.064);
        ctx.strokeStyle = white;
        ctx.lineWidth = 2;
        ctx.stroke();
        await logo(h * 0.87, white);
        ctx.fillStyle = green;
        ctx.fillRect(w * 0.14, h * 0.923 - 25, w * 0.72, 50);
        text(siteConfig.name, w / 2, h * 0.923, 32, w * 0.72, white, 500);
        const lines = fields.free.split("\n").slice(0, 12);
        lines.forEach((line, i) => text(line, w / 2, h * 0.3 + i * 85, 56, w * 0.72));
      }
      if (active) setReady(true);
    };
    draw().catch(() => {
      if (active) setError("آماده‌سازی تصویر ممکن نشد. دوباره تلاش کنید.");
    });
    return () => {
      active = false;
    };
  }, [fields, photo, zoom, offset]);
  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 12 * 1024 * 1024) {
      setError("یک عکس با حجم کمتر از ۱۲ مگابایت انتخاب کنید.");
      return;
    }
    try {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = URL.createObjectURL(file);
      const img = await loadImage(objectUrl.current);
      setPhoto(img);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setError("");
    } catch {
      setError("این عکس خوانده نشد؛ عکس دیگری انتخاب کنید.");
    }
  };
  return (
    <PageShell title="استودیو استوری" subtitle="روایت یک مسیر، با هویت آکادمی.">
      <div className="relative">
        <DoodleBackground />
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
          <Card>
            <div className="mb-7 flex flex-wrap gap-3">
              <Button
                variant={fields.template === "A" ? "default" : "outline"}
                onClick={() => setFields((f) => ({ ...f, template: "A" }))}
              >
                قبولین
              </Button>
              <Button
                variant={fields.template === "B" ? "default" : "outline"}
                onClick={() => setFields((f) => ({ ...f, template: "B" }))}
              >
                قاب و الگو
              </Button>
            </div>
            {fields.template === "A" ? (
              <>
                <div className="grid gap-5 sm:grid-cols-2">
                  {[
                    { key: "title", label: "عنوان" },
                    { key: "subtitle", label: "زیرعنوان" },
                    { key: "name", label: "نام" },
                    { key: "line1", label: "جزئیات اول" },
                    { key: "line2", label: "جزئیات دوم" },
                    { key: "line3", label: "جزئیات سوم" },
                  ].map(({ key, label }) => (
                    <div key={key}>
                      <label htmlFor={`studio-${key}`}>{label}</label>
                      <input
                        id={`studio-${key}`}
                        value={fields[key as keyof StudioFields]}
                        maxLength={120}
                        onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-7">
                  <label htmlFor="photo">عکس دانش‌آموز</label>
                  <input
                    id="photo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => void upload(e.target.files?.[0])}
                  />
                  {photo && (
                    <>
                      <label className="mt-5" htmlFor="zoom">
                        بزرگ‌نمایی عکس
                      </label>
                      <input
                        id="zoom"
                        type="range"
                        min="1"
                        max="3"
                        step="0.05"
                        value={zoom}
                        onChange={(e) => setZoom(Number(e.target.value))}
                      />
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setPhoto(null);
                          setOffset({ x: 0, y: 0 });
                          setZoom(1);
                        }}
                      >
                        حذف عکس
                      </Button>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <label htmlFor="free">متن دلخواه</label>
                <textarea
                  id="free"
                  rows={8}
                  maxLength={700}
                  value={fields.free}
                  onChange={(e) => setFields((f) => ({ ...f, free: e.target.value }))}
                />
              </>
            )}
            <PrivacyNote />
            <p className="mt-3 text-xs leading-6 text-muted-foreground">
              انتشار نام و عکس فقط با رضایت دانش‌آموز و والدین.
            </p>
            {error && (
              <p role="alert" className="mt-4 text-sm text-primary">
                {error}
              </p>
            )}
            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                disabled={!ready || drawing}
                onClick={() => {
                  setDrawing(true);
                  canvas.current?.toBlob((blob) => {
                    setDrawing(false);
                    if (blob) downloadFile("hosseiniyan-story.png", blob);
                    else setError("ذخیره تصویر ممکن نشد.");
                  }, "image/png");
                }}
              >
                <Download />
                {drawing ? "در حال آماده‌سازی…" : "دریافت تصویر"}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setFields(initial);
                  setPhoto(null);
                  setOffset({ x: 0, y: 0 });
                  setZoom(1);
                }}
              >
                <RotateCcw />
                از نو
              </Button>
            </div>
          </Card>
          <div className="mx-auto w-full max-w-[360px]">
            <canvas
              ref={canvas}
              width={1080}
              height={1920}
              aria-label="پیش‌نمایش استوری"
              className="canvas-preview"
              onPointerDown={(e) => {
                if (!photo) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
              }}
              onPointerMove={(e) => {
                if (!drag.current) return;
                const width = e.currentTarget.getBoundingClientRect().width;
                setOffset({
                  x: Math.max(
                    -1,
                    Math.min(1, drag.current.ox + (e.clientX - drag.current.x) / (width * 0.375)),
                  ),
                  y: Math.max(
                    -1,
                    Math.min(1, drag.current.oy + (e.clientY - drag.current.y) / (width * 0.375)),
                  ),
                });
              }}
              onPointerUp={() => {
                drag.current = null;
              }}
              onPointerCancel={() => {
                drag.current = null;
              }}
            />
            {photo && (
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="photo-x">موقعیت افقی</label>
                  <input
                    id="photo-x"
                    type="range"
                    min="-1"
                    max="1"
                    step=".02"
                    value={offset.x}
                    onChange={(e) => setOffset((o) => ({ ...o, x: Number(e.target.value) }))}
                  />
                </div>
                <div>
                  <label htmlFor="photo-y">موقعیت عمودی</label>
                  <input
                    id="photo-y"
                    type="range"
                    min="-1"
                    max="1"
                    step=".02"
                    value={offset.y}
                    onChange={(e) => setOffset((o) => ({ ...o, y: Number(e.target.value) }))}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
