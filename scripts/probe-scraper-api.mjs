const key = process.env.RAPIDAPI_KEY?.trim();
if (!key) {
  console.error("Set RAPIDAPI_KEY in the environment before running this script.");
  process.exit(1);
}
const track =
  "https://soundcloud.com/daughter-of-cain-610198696/wildflower-by-billie-eilish";

const page = await fetch(
  "https://rapidapi.com/salmanakbar264/api/soundcloud-scraper-and-downloader-api",
  { headers: { "User-Agent": "Mozilla/5.0", Accept: "text/html" } },
).then((r) => r.text());

const hosts = [
  ...new Set(
    [...page.matchAll(/([a-z0-9-]+\.p\.rapidapi\.com)/gi)].map((m) => m[1]),
  ),
];
console.log("Hosts from page:", hosts);

const endpointNames = [
  ...new Set(
    [...page.matchAll(/"name":"([^"]{3,100})"/g)]
      .map((m) => m[1])
      .filter((n) => /download|track|song|scrape|info|soundcloud/i.test(n)),
  ),
];
console.log("Endpoint names:", endpointNames);

const slugPaths = [
  ...new Set(
    [...page.matchAll(/"path":"([^"]+)"/g)].map((m) => m[1]),
  ),
];
console.log("Slug paths:", slugPaths);

const host =
  hosts[0] || "soundcloud-scraper-and-downloader-api.p.rapidapi.com";
const u = encodeURIComponent(track);

const candidates = [
  ...slugPaths,
  ...endpointNames.map((n) => `/${n}`),
  "/song/download",
  "/song/info",
  "/track/download",
  "/track/info",
  "/download/song",
  "/download/track",
  "/api/soundcloud/download",
  "/soundcloud/download",
  "/soundcloud/song",
  "/soundcloud/track",
  "/getTrackInfo",
  "/getSongInfo",
  "/downloadSong",
  "/downloadTrack",
  "/scrape",
  "/fetch",
  "/info",
  "/download",
  "/track",
  "/song",
];

for (const path of [...new Set(candidates)]) {
  const url = path.includes("?")
    ? `https://${host}${path}`
    : `https://${host}${path}?url=${u}`;

  for (const method of ["GET", "POST"]) {
    const options = {
      method,
      headers: {
        "x-rapidapi-host": host,
        "x-rapidapi-key": key,
        "Content-Type": "application/json",
      },
    };
    if (method === "POST") {
      options.body = JSON.stringify({ url: track });
    }

    const response = await fetch(url, options);
    if (response.status === 404) {
      continue;
    }

    const text = await response.text();
    console.log("\n=== HIT ===");
    console.log(method, path);
    console.log("status", response.status);
    console.log("content-type", response.headers.get("content-type"));
    console.log("preview", text.slice(0, 1000));
  }
}

console.log("\nDone.");
