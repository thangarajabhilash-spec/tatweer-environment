// One shared password for the whole site, held in the Worker secret SITE_PASSWORD.
// A correct password sets a signed cookie. The signing key comes from the password, so changing it signs everyone out.
const COOKIE = "tidewise_session";
const DAYS = 30;
const enc = new TextEncoder();

const hmacKey = (password) =>
  crypto.subtle.importKey("raw", enc.encode(password), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const unhex = (s) => new Uint8Array(s.match(/../g).map((h) => parseInt(h, 16)));

/** null if the request may go on to the app, otherwise the response to send instead. */
export async function requireSignIn(request, env) {
  if (!env.SITE_PASSWORD) return new Response("SITE_PASSWORD is not set.", { status: 403 }); // fail closed
  const key = await hmacKey(env.SITE_PASSWORD.trim());
  const { pathname } = new URL(request.url);

  if (pathname === "/login" && request.method === "POST") {
    const { success } = await env.LOGIN_LIMIT.limit({ key: request.headers.get("CF-Connecting-IP") ?? "unknown" });
    if (!success) return page("Too many attempts. Wait a minute, then try again.", 429);
    const given = String((await request.formData().catch(() => new FormData())).get("password") ?? "").trim();
    // Comparing signatures takes the same time however much of the password is right
    const proof = await crypto.subtle.sign("HMAC", key, enc.encode("password"));
    if (!given || !(await crypto.subtle.verify("HMAC", await hmacKey(given), proof, enc.encode("password")))) {
      return page("That password is not right.", 401);
    }
    const expires = String(Date.now() + DAYS * 864e5);
    const sig = hex(await crypto.subtle.sign("HMAC", key, enc.encode(`session ${expires}`)));
    return new Response(null, {
      status: 303,
      headers: {
        Location: "/",
        "Set-Cookie": `${COOKIE}=${expires}.${sig}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`,
      },
    });
  }

  const m = (request.headers.get("Cookie") ?? "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([0-9a-f]{64})(?:;|$)`));
  if (m && Number(m[1]) > Date.now() && (await crypto.subtle.verify("HMAC", key, unhex(m[2]), enc.encode(`session ${m[1]}`)))) {
    return pathname === "/login" ? new Response(null, { status: 303, headers: { Location: "/" } }) : null;
  }
  const wantsPage = (request.headers.get("Accept") ?? "").includes("text/html");
  return wantsPage ? page("", 401) : Response.json({ error: "Your sign-in has expired. Reload the page." }, { status: 401 });
}

function page(error, status) {
  return new Response(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<title>Sign in to Tidewise</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #edf1f6; color: #13233a;
    font: 16px/1.5 "Hanken Grotesk", system-ui, sans-serif; }
  form { width: 100%; max-width: 320px; display: grid; gap: 12px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  label { color: #50617a; }
  input, button { font: inherit; width: 100%; min-height: 44px; border-radius: 8px; padding: 8px 12px; }
  input { background: #fff; color: inherit; border: 1px solid #75879d; }
  button { background: #86288f; color: #fff; border: 0; font-weight: 600; cursor: pointer; }
  :focus-visible { outline: 2px solid #86288f; outline-offset: 2px; }
  p { margin: 0; color: #b01c3a; }
</style>
</head>
<body>
<form method="post" action="/login">
  <h1>Tidewise</h1>
  <label for="password">Password</label>
  <input id="password" name="password" type="password" autocomplete="current-password" required autofocus${error ? ' aria-describedby="error"' : ""}>
  ${error ? `<p id="error" role="alert">${error}</p>` : ""}
  <button>Sign in</button>
</form>
<p style="text-align:center;font-size:.85rem"><a href="/privacy.html">Privacy notice</a></p>
</body>
</html>`, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
