import { NextResponse } from "next/server";
import { guardAdmin } from "@backend/auth";
import { newsService } from "@backend";

export async function GET() {
  const { error } = await guardAdmin();
  if (error) return error;
  return NextResponse.json(await newsService.listNews());
}

export async function POST(request: Request) {
  const { error } = await guardAdmin();
  if (error) return error;
  try {
    const body = await request.json();
    return NextResponse.json(await newsService.createNews(body), { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create article";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
