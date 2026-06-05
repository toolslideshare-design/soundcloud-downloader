import { ImageResponse } from "next/og";
import { OG_HEIGHT, OG_WIDTH } from "@/lib/og/url";

export const runtime = "edge";

const BRAND_ORANGE = "#ff6b00";
const BRAND_ORANGE_DARK = "#e55f00";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title =
    searchParams.get("title")?.trim() || "SoundCloud Downloader";
  const description =
    searchParams.get("description")?.trim() ||
    "Download SoundCloud tracks as high-quality MP3 files.";
  const type = searchParams.get("type")?.trim() || "home";

  const badge =
    type === "article" || type === "blog"
      ? "Blog"
      : type === "legal"
        ? "Legal"
        : "Free MP3 Downloader";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: `linear-gradient(135deg, #0a0a0a 0%, #1a1208 45%, #0a0a0a 100%)`,
          color: "#ffffff",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              background: BRAND_ORANGE,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            ♪
          </div>
          <span style={{ fontSize: "28px", fontWeight: 700, color: BRAND_ORANGE }}>
            SoundCloud Downloader
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <span
            style={{
              fontSize: "22px",
              fontWeight: 600,
              color: BRAND_ORANGE,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            {badge}
          </span>
          <span
            style={{
              fontSize: title.length > 60 ? "48px" : "56px",
              fontWeight: 800,
              lineHeight: 1.1,
              maxWidth: "1000px",
            }}
          >
            {title}
          </span>
          <span
            style={{
              fontSize: "28px",
              color: "#d4d4d4",
              lineHeight: 1.4,
              maxWidth: "900px",
            }}
          >
            {description}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontSize: "22px", color: "#a3a3a3" }}>
            soundcloud-downloader.com
          </span>
          <div
            style={{
              padding: "12px 24px",
              borderRadius: "999px",
              background: BRAND_ORANGE_DARK,
              fontSize: "20px",
              fontWeight: 600,
            }}
          >
            Free · Fast · No signup
          </div>
        </div>
      </div>
    ),
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
    },
  );
}
