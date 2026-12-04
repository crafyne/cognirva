const origin = "https://akses-cognirva.crafyne.com";
// Replace these two addresses with a verified destination and sender before deploying.
const recipient = "access@example.com";
const sender = "access@example.com";
const maxBodySize = 2048;

const headers = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
};

const messages = {
  invalid: "Enter a valid email address.",
  limited: "Too many attempts. Wait one minute and try again.",
  failed: "We couldn’t send your request. Please try again shortly.",
};

function page(status = 200, message = "", confirmed = false, extraHeaders = {}) {
  return new Response(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Request access · Cognirva</title>
<style>
:root{color-scheme:light;font-family:system-ui,sans-serif;color:#172039;background:#f0f3fa}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:1rem}
main{width:min(100%,29rem);background:white;border:1px solid #dae2ef;border-radius:1.25rem;padding:clamp(1.25rem,5vw,2.5rem);box-shadow:0 1rem 3rem #15284c12}
.brand{display:inline-block;font-size:.92rem;font-weight:700;color:#354891;margin-bottom:1.4rem}
h1{margin:0 0 .65rem;font-size:clamp(1.7rem,6vw,2.3rem);letter-spacing:-.045em}
p{margin:0 0 1.25rem;line-height:1.55;color:#424e66}
label{display:block;margin-bottom:.45rem;font-weight:650}
input,button{font:inherit;border-radius:.6rem;width:100%;min-height:2.85rem}
input{border:1px solid #7785a0;padding:.6rem .8rem}
button{border:1px solid #34478d;background:#34478d;color:white;font-weight:650;margin-top:1rem;cursor:pointer}
button:hover{background:#263674}
:focus-visible{outline:3px solid #526cce;outline-offset:3px}
a{color:#33488a;text-underline-offset:.18em}
.back{display:inline-block;margin-top:1.4rem}
.error{border-left:3px solid #9c2636;padding-left:.7rem;color:#8c2331}
</style>
</head>
<body>
<main>
<span class="brand">Cognirva</span>
<h1>${confirmed ? "Request sent" : "Request access"}</h1>
<p>${confirmed ? "The Cognirva team will review your request and send you an invitation if approved." : "Enter the email address you’ll use to sign in. The Cognirva team will review your request."}</p>
${message ? `<p class="error" id="form-error" role="alert">${message}</p>` : ""}
${confirmed ? "" : `<form method="post" action="/">
<label for="email">Email address</label>
<input id="email" name="email" type="email" autocomplete="email" maxlength="254" required${message ? ' aria-describedby="form-error"' : ""}>
<button type="submit">Send request</button>
</form>`}
<a class="back" href="https://cognirva.crafyne.com/">Back to sign in</a>
</main>
</body>
</html>`, { status, headers: { ...headers, ...extraHeaders } });
}

async function readForm(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let size = 0;
  let body = "";
  try {
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      size += chunk.value.byteLength;
      if (size > maxBodySize) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
    return new URLSearchParams(body + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

function validEmail(email) {
  if (!email || email.length > 254) return false;
  const [local, domain, extra] = email.split("@");
  return extra === undefined && local.length <= 64 &&
    /^[a-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+\/=?^_`{|}~-]+)*$/i.test(local) &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain ?? "");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.origin !== origin) return new Response(null, { status: 404, headers });
    if (url.pathname === "/terkirim" && request.method === "GET") return page(200, "", true);
    if (url.pathname !== "/") return new Response(null, { status: 404, headers });
    if (request.method === "GET") return page();
    if (request.method !== "POST") return new Response(null, { status: 405, headers: { ...headers, Allow: "GET, POST" } });
    if (request.headers.get("origin") !== origin) return page(403, "Please reopen this page before submitting your request.");
    if (request.headers.get("content-type")?.split(";", 1)[0].trim() !== "application/x-www-form-urlencoded") {
      return page(415, messages.invalid);
    }

    try {
      const form = await readForm(request);
      const emails = form?.getAll("email");
      const email = emails?.length === 1 ? emails[0].trim() : "";
      if (!validEmail(email)) return page(400, messages.invalid);

      const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
      const sourceLimit = await env.REQUEST_LIMIT.limit({ key: `ip:${ip}` });
      if (!sourceLimit.success) return page(429, messages.limited, false, { "Retry-After": "60" });
      const volumeLimit = await env.VOLUME_LIMIT.limit({ key: "access-requests" });
      if (!volumeLimit.success) return page(429, messages.limited, false, { "Retry-After": "60" });

      const result = await env.EMAIL.send({
        from: { email: sender, name: "Cognirva" },
        to: recipient,
        replyTo: email,
        subject: "Cognirva access request",
        text: `Cognirva access request\n\nSubmitted email address: ${email}\n\nThe requester’s email address has not been verified. Review the request before sending an invitation.`,
      });
      if (!result?.messageId) return page(503, messages.failed);
      return new Response(null, { status: 303, headers: { ...headers, Location: "/terkirim" } });
    } catch {
      return page(503, messages.failed);
    }
  },
};
