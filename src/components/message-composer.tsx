import { useState } from "react";
import { Check, Copy, Send, Phone, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/siteConfig";
import { copyText, phoneDigits, whatsappPhone } from "@/lib/academic";
export function MessageComposer({
  message,
  preview = true,
}: {
  message: string;
  preview?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  return (
    <div>
      {preview && <div className="mb-6 whitespace-pre-wrap text-sm leading-8">{message}</div>}
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <a
            href={`https://wa.me/${whatsappPhone(siteConfig.phone)}?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noreferrer"
          >
            <Send />
            واتس‌اپ
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href={`sms:${phoneDigits(siteConfig.phone)}?body=${encodeURIComponent(message)}`}>
            پیامک
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href={`tel:${phoneDigits(siteConfig.phone)}`}>
            <Phone />
            تماس
          </a>
        </Button>
        <Button asChild variant="outline">
          <a
            href={`https://instagram.com/${siteConfig.instagram}`}
            target="_blank"
            rel="noreferrer"
          >
            <Instagram />
            اینستاگرام
          </a>
        </Button>
        {Object.entries(siteConfig.channels)
          .filter(([, url]) => url)
          .map(([name, url]) => (
            <Button asChild variant="outline" key={name}>
              <a href={url} target="_blank" rel="noreferrer">
                {
                  ({ eitaa: "ایتا", bale: "بله", telegram: "تلگرام" } as Record<string, string>)[
                    name
                  ]
                }
              </a>
            </Button>
          ))}
        <Button
          variant="outline"
          onClick={async () => {
            const ok = await copyText(message);
            setCopied(ok);
            setError(ok ? "" : "کپی ممکن نشد؛ متن را انتخاب و کپی کنید.");
          }}
        >
          {copied ? <Check /> : <Copy />}
          {copied ? "کپی شد" : "کپی متن"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-primary">
          {error}
        </p>
      )}
      <p className="mt-5 text-xs leading-6 text-muted-foreground">
        ارسال فقط با انتخاب شماست؛ پیوند پیام‌رسان در همان سرویس باز می‌شود.
      </p>
    </div>
  );
}
