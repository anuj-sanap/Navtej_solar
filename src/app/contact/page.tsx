import { Navbar } from "@/components/layout/Navbar";
import { Container } from "@/components/ui/Container";
import { QuoteForm } from "@/components/forms/QuoteForm";
import { MapPinIcon } from "@/components/icons/ServiceIcons";
import { MapEmbed } from "@/components/ui/MapEmbed";

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="bg-background">
        <section className="bg-white py-16 sm:py-24">
          <Container>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#b07d00]">Start a conversation</p>
            <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-[1.05] text-brand-primary sm:text-6xl">
              Let&apos;s make your energy bill lighter.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-text-secondary">
              Tell us what you are planning and we will come back with a clear next step, not a hard sell.
            </p>
          </Container>
        </section>

        <section className="py-12 sm:py-20">
          <Container>
            <div className="grid gap-10 lg:grid-cols-[.75fr_1.25fr]">
              <div>
                <h2 className="text-3xl font-semibold text-brand-primary">Talk to Navtej</h2>
                <div className="mt-8 grid gap-6 text-sm">
                  {[
                    ["Call", "+91 94032 77273", "tel:+919403277273"],
                    ["WhatsApp", "+91 94032 77273", "https://wa.me/919403277273"],
                    ["Email", "hello@navtejsolartech.in", "mailto:hello@navtejsolartech.in"],
                  ].map(([label, value, href]) => (
                    <a
                      key={label}
                      href={href}
                      target={href.startsWith("http") ? "_blank" : undefined}
                      rel="noreferrer"
                      className="rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md"
                    >
                      <span className="block text-xs font-bold uppercase tracking-[.14em] text-[#b07d00]">
                        {label}
                      </span>
                      <span className="mt-2 block font-bold text-brand-primary">{value}</span>
                    </a>
                  ))}
                  <div className="rounded-2xl bg-brand-primary p-5 text-white">
                    <span className="block text-xs font-bold uppercase tracking-[.14em] text-brand-secondary">
                      Service locations
                    </span>
                    <span className="mt-2 block font-bold">Nashik, Sinnar, Ozar and nearby regions</span>
                  </div>
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                    <MapEmbed
                      title="Navtej Solartech Energy service area map for Nashik, Maharashtra"
                      className="h-52 w-full"
                    />
                    <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2.5 text-xs">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                        <MapPinIcon className="h-4 w-4" />
                        Nashik, Maharashtra
                      </span>
                      <a
                        href="https://www.google.com/maps/search/?api=1&query=Nashik+Maharashtra"
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-[#b07d00] hover:underline"
                      >
                        Open in Google Maps ↗
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <QuoteForm variant="contact" />
            </div>
          </Container>
        </section>
      </main>
    </>
  );
}
