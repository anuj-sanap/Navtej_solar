import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Solar Savings Calculator",
  description:
    "Plan affordable rooftop solar in Nashik with instant system estimates, savings and subsidy guidance for on-grid, hybrid and net metering projects.",
  alternates: { canonical: "/calculator" },
};

export default function CalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
