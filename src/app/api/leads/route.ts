import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDatabase } from "@/lib/db";
import { Lead } from "@/lib/models/Lead";
import { calculateSolar } from "@/lib/calculator/calculate";
import { sendWhatsAppNotification } from "@/lib/whatsapp";
import { sendToMakeWebhook } from "@/lib/make-webhook";

const PHONE_PATTERN = /^(?:(?:\+91|0)?[6-9]\d{9})$/;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const rateLimitByIp = new Map<string, { count: number; resetAt: number }>();

const leadInput = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  phone: z.string().trim().transform((phone) => phone.replace(/[\s()-]/g, "")).pipe(
    z.string().regex(PHONE_PATTERN, "Enter a valid Indian mobile number.")
  ),
  email: z.string().trim().email().optional().or(z.literal("")),
  location: z.string().trim().min(2, "Location is required").max(100),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  contactMethod: z.enum(["phone", "whatsapp", "email"]).optional(),
  systemSizeKw: z.coerce.number().int().min(1).max(20).optional(),
  calculatorResult: z.any().optional(),
  plotSize: z.coerce.number().positive().optional(),
  electricityBill: z.coerce.number().positive().optional(),
  source: z.string().optional(),
});

function rateLimitResponse(ip: string): NextResponse | null {
  const now = Date.now();
  for (const [key, entry] of rateLimitByIp) {
    if (entry.resetAt <= now) rateLimitByIp.delete(key);
  }

  const current = rateLimitByIp.get(ip);
  if (!current || current.resetAt <= now) {
    rateLimitByIp.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return null;
  }

  if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSeconds = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    return NextResponse.json(
      { error: "Too many quote requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } }
    );
  }

  current.count += 1;
  return null;
}

function getClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

export async function POST(request: Request) {
  try {
    const limited = rateLimitResponse(getClientIp(request));
    if (limited) return limited;

    const body = await request.json();
    if (body && typeof body === "object" && "website" in body && body.website) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const parsed = leadInput.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0]?.message ?? "Please check the form fields.";
      return NextResponse.json({ error: issue }, { status: 400 });
    }

    const {
      name,
      phone,
      email,
      location,
      message,
      contactMethod,
      systemSizeKw,
      calculatorResult,
      plotSize,
      electricityBill,
      source = "website",
    } = parsed.data;

    const requestedSize = systemSizeKw ?? calculatorResult?.systemSizeKw;
    const calcData = requestedSize ? calculateSolar(requestedSize, electricityBill) : calculatorResult;

    const leadRecord = {
      name,
      phone,
      email: email || undefined,
      location,
      message: message || "Interested in a solar consultation and quotation.",
      contactMethod: contactMethod || "whatsapp",
      systemSizeKw: requestedSize,
      calculatorData: calcData,
      plotSize,
      electricityBill,
      source,
      status: "new",
      createdAt: new Date(),
    };

    const database = await connectDatabase();
    if (!database) {
      return NextResponse.json(
        {
          error: "Quote requests are temporarily unavailable because enquiry storage is offline. Please call or WhatsApp us at +91 94032 77273.",
        },
        { status: 503 }
      );
    }

    try {
      await Lead.create(leadRecord);
    } catch (error) {
      console.error("POST /api/leads database write failed:", error);
      return NextResponse.json(
        {
          error: "We could not save your enquiry right now. Please call or WhatsApp us at +91 94032 77273.",
        },
        { status: 503 }
      );
    }

    // Build direct WhatsApp message for the owner
    const ownerPhone = (
      process.env.NEXT_PUBLIC_OWNER_WHATSAPP ||
      process.env.OWNER_PHONE ||
      "919403277273"
    ).replace(/[^0-9]/g, "");

    const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

    let whatsappText = `☀️ *NEW SOLAR QUOTE ENQUIRY*\n`;
    whatsappText += `━━━━━━━━━━━━━━━━━━━━━\n`;
    whatsappText += `👤 *Customer Name:* ${name}\n`;
    whatsappText += `📞 *Phone:* ${phone}\n`;
    whatsappText += `📍 *Location:* ${location}\n`;
    if (email) whatsappText += `📧 *Email:* ${email}\n`;
    if (plotSize) whatsappText += `🏠 *Plot/Roof Size:* ${plotSize} sq ft\n`;
    if (electricityBill) whatsappText += `⚡ *Monthly Bill:* ₹${electricityBill.toLocaleString("en-IN")}\n`;
    if (requestedSize) whatsappText += `🔆 *Requested System:* ${requestedSize} kW\n`;
    if (calcData?.estimatedCostInr) {
      whatsappText += `💰 *Est. Cost:* ${inr.format(calcData.estimatedCostInr)}\n`;
      whatsappText += `💵 *Est. Annual Savings:* ${inr.format(calcData.annualSavingInr)}\n`;
      if (calcData?.billReductionPercent) {
        whatsappText += `📉 *Bill Reduction:* ~${calcData.billReductionPercent}%\n`;
      }
      whatsappText += `⏱️ *Payback:* ${typeof calcData.paybackYears === "number" ? calcData.paybackYears.toFixed(1) : calcData.paybackYears} yrs\n`;
    }
    whatsappText += `📲 *Contact Preference:* ${contactMethod || "WhatsApp"}\n`;
    if (message) whatsappText += `💬 *Note:* ${message}\n`;
    whatsappText += `━━━━━━━━━━━━━━━━━━━━━\n`;
    whatsappText += `_Navtej Solartech Energy System Lead_`;

    // Dispatch directly to owner WhatsApp via server
    const dispatchResult = await sendWhatsAppNotification(whatsappText, ownerPhone);
    await sendToMakeWebhook({
      name,
      phone,
      email,
      message: message || `Quote enquiry from ${location}`,
      page: source,
      timestamp: new Date().toISOString(),
    });

    const whatsappUrl = `https://wa.me/${ownerPhone}?text=${encodeURIComponent(whatsappText)}`;

    return NextResponse.json(
      {
        ok: true,
        whatsappUrl,
        ownerPhone,
        dispatchResult,
        message: "Your enquiry has been received and sent directly to Navtej Solartech on WhatsApp.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/leads error:", error);
    return NextResponse.json({ error: "We could not save your enquiry right now." }, { status: 500 });
  }
}
