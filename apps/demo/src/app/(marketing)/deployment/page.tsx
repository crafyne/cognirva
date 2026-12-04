import { SignalDeploymentPage } from "@/components/marketing/SignalDeploymentPage";

export const metadata = {
  title: "Deployment",
  description:
    "A four-stage Cognirva pilot deployment with reviewable outputs, verification, and rollback.",
};

export default function DeploymentPage() {
  return <SignalDeploymentPage />;
}
