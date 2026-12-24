/**
 * Routes visitors from Romania to the Romanian-language profile.
 * Other countries continue to see the existing site.
 *
 * Deploy as a Cloudflare Worker and attach to:
 *   mohsen.taromi.net/*
 */
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const country = request.cf?.country || request.headers.get("CF-IPCountry") || "";

    // Keep the Romanian section, technical assets, verification files and downloads.
    const path = url.pathname;
    const isRomanianPath = path === "/ro" || path.startsWith("/ro/");
    const isTechnicalPath =
      path === "/robots.txt" ||
      path === "/sitemap.xml" ||
      path.startsWith("/.well-known/") ||
      /\.(?:css|js|mjs|png|jpe?g|gif|webp|svg|ico|pdf|woff2?|ttf|otf|eot|xml|txt|json|webmanifest|map)$/i.test(path);

    if (
      country.toUpperCase() === "RO" &&
      (request.method === "GET" || request.method === "HEAD") &&
      !isRomanianPath &&
      !isTechnicalPath
    ) {
      const target = new URL(url);
      target.pathname =
        path === "/employers.html" || path === "/fa/employers.html"
          ? "/ro/angajatori.html"
          : "/ro/";
      return new Response(null, {
        status: 302,
        headers: {
          Location: target.toString(),
          "Cache-Control": "private, no-store, max-age=0",
          "Vary": "CF-IPCountry"
        }
      });
    }

    return fetch(request);
  }
};
