import { SignalLegalPage } from "@/components/marketing/SignalLegalPage";

export const metadata = {
  title: "Privacy",
  description: "Draft privacy notice for the Cognirva website and pilot request.",
};

export default function PrivacyPage() {
  return <SignalLegalPage kind="privacy" />;
}
