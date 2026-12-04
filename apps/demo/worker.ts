import app from "vinext/server/fetch-handler";
import { pilotRequestPath } from "./src/lib/pilot-request";
import { handlePilotRequest } from "./src/lib/pilot-request-server";

type PilotServices = NonNullable<Parameters<typeof handlePilotRequest>[1]>;

const worker = {
  ...app,
  fetch(request: Request, env: PilotServices, context: Parameters<typeof app.fetch>[2]) {
    if (new URL(request.url).pathname.replace(/\/$/, "") === pilotRequestPath) {
      return handlePilotRequest(request, env);
    }
    return app.fetch(request, env, context);
  },
};

export default worker;
