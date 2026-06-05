import { NextResponse } from "next/server";
import { getDownloadFile } from "@/lib/soundcloud/download-cache";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ token: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { token } = await context.params;
  const entry = getDownloadFile(token);

  if (!entry) {
    return NextResponse.json(
      { error: "Download link expired or not found." },
      { status: 404 },
    );
  }

  return new NextResponse(new Uint8Array(entry.buffer), {
    status: 200,
    headers: {
      "Content-Type": entry.contentType,
      "Content-Disposition": `attachment; filename="${entry.filename.replace(/"/g, "")}"`,
      "Content-Length": String(entry.buffer.length),
      "Cache-Control": "private, no-store",
    },
  });
}
