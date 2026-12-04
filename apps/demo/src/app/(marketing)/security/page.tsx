import { SignalSecurityPage } from "@/components/marketing/SignalSecurityPage";

export const metadata = {
  title: "Security",
  description:
    "Cognirva checks authorization before retrieval and follows the same decision through citations, previews, and exports.",
};

export default function SecurityPage() {
  return <SignalSecurityPage />;
}
