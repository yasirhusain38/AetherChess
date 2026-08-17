/** Google Search Console HTML-file verification. Do not remove. */
export function GET() {
  return new Response("google-site-verification: google220de0d33efb974b.html\n", {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
