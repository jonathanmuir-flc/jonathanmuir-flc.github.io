import { defineMiddleware } from "astro:middleware";
import { joinLastTwoWords } from "./lib/typography";

/**
 * Applies the no-single-word-line rule to every HTML page. The site is
 * static, so this runs once per page at build time (and per request in
 * dev) and ships no JavaScript.
 */
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (!response.headers.get("content-type")?.includes("text/html")) return response;
  const html = await response.text();
  return new Response(joinLastTwoWords(html), {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
});
