import { NextResponse } from "next/server";
import { guardAdmin } from "@backend/auth";
import { mediaService } from "@backend";

export async function GET() {
  const { error } = await guardAdmin();
  if (error) return error;
  return NextResponse.json(await mediaService.listMedia());
}

export async function POST(request: Request) {
  const { error } = await guardAdmin();
  if (error) return error;
  try {
    const body = await request.json();
    return NextResponse.json(await mediaService.createMedia(body), { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create media";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
