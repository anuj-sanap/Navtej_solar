"use client";

import { FormEvent, useState } from "react";

type QuoteFormProps = {
  variant: "home" | "contact";
};

type QuoteField = "name" | "phone" | "location";
type QuoteErrors = Partial<Record<QuoteField, string>>;
type QuoteValues = {
  name: string;
  phone: string;
  location: string;
  email: string;
  plotSize: string;
  electricityBill: string;
  message: string;
};

const INDIAN_MOBILE_PATTERN = /^(?:(?:\+91|0)?[6-9]\d{9})$/;

function normalizePhone(phone: string) {
  return phone.replace(/[\s()-]/g, "");
}

function validateField(field: QuoteField, value: string) {
  if (field === "name" && value.trim().length < 2) return "Enter your name (at least 2 characters).";
  if (field === "location" && value.trim().length < 2) return "Enter your area or location.";
  if (field === "phone" && !INDIAN_MOBILE_PATTERN.test(normalizePhone(value))) {
    return "Enter a valid Indian mobile number (10 digits, starting 6-9).";
  }
  return "";
}

function parseOptionalNumber(value: string) {
  const parsed = Number(value.replace(/[^0-9.]/g, ""));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

export function QuoteForm({ variant }: QuoteFormProps) {
  const [values, setValues] = useState<QuoteValues>({
    name: "",
    phone: "",
    location: "",
    email: "",
    plotSize: "",
    electricityBill: "",
    message: "",
  });
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  function updateValue(field: keyof QuoteValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (field === "name" || field === "phone" || field === "location") {
      setErrors((current) => {
        if (!(field in current)) return current;
        const error = validateField(field, value);
        return { ...current, [field]: error || undefined };
      });
    }
    if (errorMessage) setErrorMessage("");
  }

  function blurField(field: QuoteField) {
    setErrors((current) => ({
      ...current,
      [field]: validateField(field, values[field]) || undefined,
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (formData.get("website")) {
      setStatus("success");
      return;
    }

    const nextErrors: QuoteErrors = {
      name: validateField("name", values.name) || undefined,
      phone: validateField("phone", values.phone) || undefined,
      location: validateField("location", values.location) || undefined,
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setStatus("sending");
    setErrorMessage("");

    const plotSize = parseOptionalNumber(values.plotSize);
    const electricityBill = parseOptionalNumber(values.electricityBill);
    const message = values.message.trim() ||
      (variant === "home"
        ? `Homepage quote — Plot: ${plotSize ?? "Not specified"} sq ft, Bill: ${electricityBill ?? "Not specified"}.`
        : `Contact enquiry from ${values.location.trim()}`);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          phone: normalizePhone(values.phone),
          email: values.email.trim(),
          location: values.location.trim(),
          plotSize,
          electricityBill,
          message,
          source: variant === "home" ? "homepage_quote" : "contact",
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to send your enquiry.");

      setStatus("success");
      setValues({
        name: values.name,
        phone: values.phone,
        location: values.location,
        email: "",
        plotSize: "",
        electricityBill: "",
        message: "",
      });
    } catch (error) {
      setStatus("idle");
      setErrorMessage(error instanceof Error ? error.message : "Something went wrong. Please call or WhatsApp us.");
    }
  }

  const formClassName = "rounded-3xl bg-white p-6 shadow-[0_16px_45px_rgba(11,37,90,.08)] sm:p-8";
  const inputClassName =
    "mt-2 w-full min-w-0 rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal outline-none transition focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10";

  if (status === "success") {
    return (
      <div
        role="status"
        className="flex min-h-[360px] flex-col items-center justify-center rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-[0_20px_50px_rgba(16,185,129,.1)]"
      >
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </span>
        <h3 className="mt-6 text-2xl font-bold text-brand-primary">Thanks, {values.name}!</h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
          Your enquiry for {values.location || "Nashik"} has been received. Our solar team will contact you shortly.
        </p>
        <div className="mt-6 flex w-full max-w-sm flex-col gap-3 sm:flex-row">
          <a
            href="tel:+919403277273"
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-brand-primary px-5 text-sm font-bold text-white"
          >
            Call us
          </a>
          <a
            href="https://wa.me/919403277273"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-[#25D366] px-5 text-sm font-bold text-white"
          >
            WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-slate-200 bg-slate-50 px-5 text-sm font-semibold text-slate-700"
          >
            Send another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className={formClassName}>
      {variant === "contact" && (
        <>
          <h2 className="text-2xl font-semibold text-brand-primary">Request a free quote</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Direct enquiry to our Nashik engineering team for custom rooftop solar sizing and subsidy advice.
          </p>
        </>
      )}
      <input
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      <div className={`grid gap-5 sm:grid-cols-2 ${variant === "contact" ? "mt-7" : ""}`}>
        <label htmlFor={`quote-${variant}-name`} className={`text-xs font-bold text-brand-primary ${variant === "home" ? "sm:col-span-2" : ""}`}>
          Full name
          <input
            id={`quote-${variant}-name`}
            name="name"
            value={values.name}
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `quote-${variant}-name-error` : undefined}
            onChange={(event) => updateValue("name", event.target.value)}
            onBlur={() => blurField("name")}
            className={inputClassName}
            placeholder="e.g. Ramesh Patel"
          />
          {errors.name && <span id={`quote-${variant}-name-error`} className="mt-1 block text-xs font-medium text-red-700">{errors.name}</span>}
        </label>
        <label htmlFor={`quote-${variant}-phone`} className="text-xs font-bold text-brand-primary">
          Phone number
          <input
            id={`quote-${variant}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            value={values.phone}
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `quote-${variant}-phone-error` : undefined}
            onChange={(event) => updateValue("phone", event.target.value)}
            onBlur={() => blurField("phone")}
            className={inputClassName}
            placeholder="+91 94032 77273"
          />
          {errors.phone && <span id={`quote-${variant}-phone-error`} className="mt-1 block text-xs font-medium text-red-700">{errors.phone}</span>}
        </label>
        <label htmlFor={`quote-${variant}-location`} className="text-xs font-bold text-brand-primary">
          Location
          <input
            id={`quote-${variant}-location`}
            name="location"
            value={values.location}
            autoComplete="address-level2"
            aria-invalid={Boolean(errors.location)}
            aria-describedby={errors.location ? `quote-${variant}-location-error` : undefined}
            onChange={(event) => updateValue("location", event.target.value)}
            onBlur={() => blurField("location")}
            className={inputClassName}
            placeholder="e.g. Gangapur Road, Nashik"
          />
          {errors.location && <span id={`quote-${variant}-location-error`} className="mt-1 block text-xs font-medium text-red-700">{errors.location}</span>}
        </label>
        {variant === "home" ? (
          <>
            <label htmlFor="quote-home-plotSize" className="text-xs font-bold text-brand-primary">
              Plot / roof size
              <input id="quote-home-plotSize" name="plotSize" value={values.plotSize} onChange={(event) => updateValue("plotSize", event.target.value)} className={inputClassName} placeholder="e.g. 1200 sq ft" />
            </label>
            <label htmlFor="quote-home-electricityBill" className="text-xs font-bold text-brand-primary">
              Monthly electricity bill
              <input id="quote-home-electricityBill" name="electricityBill" inputMode="numeric" value={values.electricityBill} onChange={(event) => updateValue("electricityBill", event.target.value)} className={inputClassName} placeholder="e.g. ₹3,500" />
            </label>
          </>
        ) : (
          <>
            <label htmlFor="quote-contact-email" className="text-xs font-bold text-brand-primary">
              Email (optional)
              <input id="quote-contact-email" name="email" type="email" autoComplete="email" value={values.email} onChange={(event) => updateValue("email", event.target.value)} className={inputClassName} placeholder="ramesh@example.com" />
            </label>
            <label htmlFor="quote-contact-message" className="text-xs font-bold text-brand-primary sm:col-span-2">
              How can we help?
              <textarea id="quote-contact-message" name="message" rows={4} value={values.message} onChange={(event) => updateValue("message", event.target.value)} className={inputClassName} placeholder="Tell us about your home, monthly bill, or requirements" />
            </label>
          </>
        )}
      </div>
      {errorMessage && (
        <div role="alert" className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
          <p>{errorMessage}</p>
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            <a className="underline" href="tel:+919403277273">Call +91 94032 77273</a>
            <a className="underline" href="https://wa.me/919403277273" target="_blank" rel="noreferrer">WhatsApp us</a>
          </p>
        </div>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-7 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-brand-primary px-6 py-4 text-sm font-bold text-white shadow-lg shadow-brand-primary/20 transition hover:-translate-y-0.5 hover:bg-brand-primary-hover disabled:pointer-events-none disabled:opacity-60"
      >
        {status === "sending" ? "Submitting enquiry..." : "Request Free Quote →"}
      </button>
      <p className="mt-3 text-center text-[11px] text-slate-500">
        By submitting, you agree to be contacted about your solar enquiry.
      </p>
    </form>
  );
}
