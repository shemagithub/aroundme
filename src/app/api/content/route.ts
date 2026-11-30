import { NextResponse } from "next/server";
import { getPublicContent } from "@backend/content";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await getPublicContent();
  return NextResponse.json(content);
}
