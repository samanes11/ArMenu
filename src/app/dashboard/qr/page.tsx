import QRCode from "qrcode";
import { headers } from "next/headers";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PrintButton } from "./print-button";

export default async function QrPage() {
  const session = await getSession();
  await connectDB();

  const restaurant = await Restaurant.findById(session!.restaurantId).select("name qrTargetUrl").lean();
  if (!restaurant) return null;

  // The QR always encodes this stable /go link, so the printed code never
  // changes; /go redirects to the target address saved in settings.
  // Build it from the actual request host (not an env var), so the QR always
  // points at the real domain serving this page.
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ||
    (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  const menuUrl = `${proto}://${host}/go`;
  const qrDataUrl = await QRCode.toDataURL(menuUrl, { width: 480, margin: 2 });

  return (
    <Card className="print-sheet materialize mx-auto flex max-w-md flex-col items-center gap-4 p-8 text-center">
      <h2 className="text-display text-white">{restaurant.name}</h2>
      <h1 className="text-title text-gold-400">برای دیدن منو اسکن کنید</h1>
      <p className="no-print text-caption text-white/60">این کد را چاپ و روی میزها نصب کنید.</p>

      <div className="rounded-2xl bg-white p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qrDataUrl} alt="QR کد منو" className="h-56 w-56" />
      </div>

      <p dir="ltr" className="text-caption text-white/45">{menuUrl}</p>
      <p className="no-print text-caption text-white/60">
        مقصد فعلی اسکن:{" "}
        <span dir="ltr" className="text-gold-400">
          {restaurant.qrTargetUrl || "صفحه‌ی اصلی منو"}
        </span>
      </p>

      <div className="no-print flex gap-3">
        <PrintButton />
        <Button asChild>
          <a href={qrDataUrl} download="qr-menu.png">دانلود تصویر QR</a>
        </Button>
      </div>
    </Card>
  );
}
