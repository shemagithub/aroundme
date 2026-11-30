import { NextResponse } from "next/server";
import { guardAdmin } from "@backend/auth";
import { settingsService } from "@backend";

export async function GET() {
  const { error } = await guardAdmin();
  if (error) return error;
  return NextResponse.json(await settingsService.getSettingsMap());
}

export async function PUT(request: Request) {
  const { error } = await guardAdmin();
  if (error) return error;
  try {
    const body = (await request.json()) as Record<string, string>;
    return NextResponse.json(await settingsService.saveSettings(body));
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Could not save settings" }, { status: 500 });
  }
}
