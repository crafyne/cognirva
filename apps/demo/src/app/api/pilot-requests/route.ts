import { handlePilotRequest } from "@/lib/pilot-request-server";

export function POST(request: Request) {
  return handlePilotRequest(request);
}
