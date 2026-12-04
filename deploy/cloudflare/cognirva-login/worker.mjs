const hostname = "cognirva.crafyne.com";
const loginPath = "/auth/login";
const scriptPath = "/auth/login/request-access.js";
const asset = String.raw`
(() => {
  function addRequestAccess() {
    if (!/^\/auth\/login\/?$/.test(location.pathname)) return;
    const card = document.querySelector(".cognirva-auth-card");
    if (!card || card.querySelector("[data-cognirva-request-access]")) return;
    const action = document.createElement("a");
    action.dataset.cognirvaRequestAccess = "";
    action.href = "https://akses-cognirva.crafyne.com/";
    action.textContent = "Request Access";
    action.className = "cognirva-request-access mainUiAction";
    card.append(action);
  }

  const observer = new MutationObserver(addRequestAccess);
  observer.observe(document.body, { childList: true, subtree: true });
  addRequestAccess();
})();
`;

const addon = `
<style>
.cognirva-auth-card .cognirva-request-access {
  align-items:center; justify-content:center; display:flex; width:100%;
  min-height:2.5rem; margin-top:1rem; padding:.5rem 1rem; border-radius:.5rem;
  border:1px solid var(--border-01); background:var(--background-tint-00);
  color:var(--text-05); text-decoration:none;
}
.cognirva-auth-card .cognirva-request-access:hover {background:var(--background-tint-01)}
.cognirva-auth-card .cognirva-request-access:focus-visible {
  outline:2px solid var(--theme-primary-05); outline-offset:2px;
}
</style>
<script src="${scriptPath}" defer></script>
`;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.hostname === hostname && url.pathname === scriptPath && request.method === "GET") {
      return new Response(asset, { headers: {
        "Content-Type": "text/javascript; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      }});
    }

    const upstream = await fetch(new Request(request, { redirect: "manual" }));
    if (url.hostname !== hostname || !["/", loginPath, loginPath + "/"].includes(url.pathname) ||
        request.method !== "GET" || upstream.status !== 200 ||
        !upstream.headers.get("Content-Type")?.toLowerCase().startsWith("text/html")) return upstream;

    const transformed = new HTMLRewriter().on("body", {
      element(body) { body.append(addon, { html: true }); },
    }).transform(upstream);
    const response = new Response(transformed.body, transformed);
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.delete("Content-Length");
    response.headers.delete("ETag");
    return response;
  },
};
