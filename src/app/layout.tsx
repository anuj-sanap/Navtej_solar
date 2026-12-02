import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { site } from "@/data/site";
import { VisitorTracker } from "@/components/analytics/VisitorTracker";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://navtejsolartech.com"),
  title: {
    default: `${site.name} | Clean Solar Energy`,
    template: `%s | ${site.name}`,
  },
  description:
    "Navtej Solartech Energy helps homes and businesses in Nashik transition to clean, reliable solar energy.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: site.name,
    title: `${site.name} | Clean Solar Energy`,
    description:
      "Reliable rooftop solar solutions, subsidy guidance and net metering support for homes and businesses in Nashik.",
    images: [
      {
        url: site.logo,
        width: 1200,
        height: 630,
        alt: `${site.name} solar solutions`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} | Clean Solar Energy`,
    description:
      "Reliable rooftop solar solutions, subsidy guidance and net metering support for homes and businesses in Nashik.",
    images: [site.logo],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const localBusiness = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: site.name,
    telephone: site.phone,
    email: site.email,
    logo: `https://navtejsolartech.com${site.logo}`,
    image: `https://navtejsolartech.com${site.logo}`,
    url: "https://navtejsolartech.com",
    areaServed: ["Nashik", "Sinnar", "Ozar"],
  };

  return (
    <html lang="en-IN">
      <body className={`${inter.variable} font-sans antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }}
        />
        <VisitorTracker />
        {children}
      </body>
    </html>
  );
}
