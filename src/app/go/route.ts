import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";

// Stable link encoded in the printed QR code. It redirects to the target
// address the owner saved in dashboard settings (qrTargetUrl), so changing
// the destination never requires reprinting the QR. Empty target = home page.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  await connectDB();
  const restaurant = await Restaurant.findOne().select("qrTargetUrl").lean();
  const target = restaurant?.qrTargetUrl || "/";

  const res = NextResponse.redirect(new URL(target, req.url), 307);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
