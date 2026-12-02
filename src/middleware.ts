import { defineMiddleware } from "astro:middleware";

const apiPath = "/api/keystatic";
const cookieName = "__Host-dbs-keystatic-oauth";
const cookieOptions = { path: "/", secure: true, httpOnly: true, sameSite: "lax" } as const;

export const onRequest = defineMiddleware(async ({ request, site, cookies }, next) => {
  const url = new URL(request.url);
  const path = url.pathname;
  const isApi = path === apiPath || path.startsWith(`${apiPath}/`);
  const isEditor = path === "/keystatic" || path.startsWith("/keystatic/");
  if ((!isApi && !isEditor) || import.meta.env.PUBLIC_KEYSTATIC_MODE !== "github") return next();

  const noStore = { "Cache-Control": "no-store" };
  let apiRoute = "";
  if (isApi) {
    // Match the normalized path used by Keystatic's API handler.
    try {
      apiRoute = path.slice(apiPath.length).split("/").map(decodeURIComponent).filter(Boolean).join("/");
    } catch {
      return new Response(null, { status: 400, headers: noStore });
    }
  }

  const isCallback = apiRoute === "github/oauth/callback";
  if (import.meta.env.PROD && site && url.origin !== site.origin) {
    // The existing GitHub App callback belongs to the canonical production origin.
    if (isCallback || request.method !== "GET") {
      return new Response(null, { status: 400, headers: noStore });
    }
    return new Response(null, {
      status: 307,
      headers: { ...noStore, Location: new URL(url.pathname + url.search, site).href },
    });
  }

  if (isCallback) {
    const expectedState = cookies.get(cookieName)?.value;
    if (request.method !== "GET" || !expectedState || url.searchParams.get("state") !== expectedState) {
      return new Response("Start de GitHub-aanmelding opnieuw vanuit Keystatic.", {
        status: 400,
        headers: noStore,
      });
    }
    cookies.delete(cookieName, cookieOptions);
  }

  const response = await next();
  const headers = new Headers(response.headers);

  if (apiRoute === "github/login" || apiRoute === "github/repo-not-found") {
    const location = headers.get("Location");
    if (location?.startsWith("https://github.com/login/oauth/authorize?")) {
      const github = new URL(location);
      // Keep Keystatic's state when it also carries a deep link.
      const state = github.searchParams.get("state") || crypto.randomUUID();
      github.searchParams.set("state", state);
      cookies.set(cookieName, state, { ...cookieOptions, maxAge: 600 });
      headers.set("Location", github.href);
    }
  }

  headers.set("Cache-Control", "no-store");
  return new Response(response.body, { status: response.status, headers });
});
