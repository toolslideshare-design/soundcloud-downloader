const url =
  "https://rapidapi.com/salmanakbar264/api/soundcloud-scraper-and-downloader-api";

const html = await fetch(url, {
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    Accept: "text/html",
  },
}).then((r) => r.text());

const patterns = [
  /apiendpoint-[a-f0-9-]+/gi,
  /"route":"([^"]+)"/g,
  /"method":"(GET|POST|PUT|DELETE)"/g,
  /soundcloud-scraper[^"'\s]*/gi,
  /\/[a-z0-9-]+\/[a-z0-9-?=&]+/gi,
];

for (const pattern of patterns) {
  const matches = [...html.matchAll(pattern)].map((m) => m[1] ?? m[0]);
  const unique = [...new Set(matches)].slice(0, 30);
  if (unique.length) {
    console.log("\nPattern", pattern, unique);
  }
}

const idx = html.indexOf("download");
while (idx !== -1) {
  console.log("context", html.slice(Math.max(0, idx - 80), idx + 120).replace(/\s+/g, " "));
  break;
}

// Search for JSON blobs containing endpoint
const jsonLike = [...html.matchAll(/\{"id":"[^"]+","name":"[^"]+"/g)].slice(0, 20);
console.log("\njsonLike", jsonLike.map((m) => m[0]));
