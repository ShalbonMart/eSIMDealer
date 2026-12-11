const NAMES: Record<string, string> = {
  "/": "eSIMDealer.net",
  "/shop": "eSIM Shop",
  "/activation": "eSIM Activation",
  "/zip": "ZIP Finder",
  "/help": "eSIM Help",
  "/help/iphone": "iPhone eSIM Help",
  "/help/android": "Android eSIM Help",
  "/help/samsung": "Samsung eSIM Help",
  "/help/wifi-iphone": "Wi-Fi Calling iPhone",
  "/help/wifi-android": "Wi-Fi Calling Android",
  "/help/troubleshooting": "eSIM Fixes",
  "/help/addresses": "Wi-Fi Addresses",
  "/blog": "eSIMDealer Blog",
  "/faq": "eSIMDealer FAQ",
  "/contact": "Contact eSIMDealer",
};

/** Per-page PWA manifest so Add-to-Home-Screen shortcuts open that page. */
export function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  let start = url.searchParams.get("start") ?? "/";
  if (!/^\/[a-z0-9\-/]*$/i.test(start)) start = "/";
  const name = NAMES[start] ?? "eSIMDealer.net";
  return Response.json(
    {
      name: `${name} — eSIMDealer.net`,
      short_name: name,
      start_url: start,
      scope: start === "/" ? "/" : start,
      display: "standalone",
      background_color: "#0a2038",
      theme_color: "#0b6ae0",
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } },
  );
}
