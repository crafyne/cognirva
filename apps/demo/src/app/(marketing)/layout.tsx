import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { DocumentLanguage } from "@/components/i18n/DocumentLanguage";
import { SignalShell } from "@/components/marketing/SignalShell";

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-signal-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Cognirva | Every answer has a trace",
    template: "%s | Cognirva",
  },
  description:
    "Cognirva is a private knowledge workspace that shows the question, access boundary, sources, and citations behind every answer.",
  applicationName: "Cognirva",
  robots: { index: true, follow: true },
  openGraph: {
    title: "Cognirva | Every answer has a trace",
    description:
      "A private knowledge workspace with an inspectable path from question to citation. Built for private deployments.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#090d0b",
};

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={hankenGrotesk.variable}>
      <DocumentLanguage lang="en" />
      <SignalShell>{children}</SignalShell>
    </div>
  );
}
