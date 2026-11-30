import { NextResponse } from "next/server";
import { guardAdmin } from "@backend/auth";
import { toursService } from "@backend";

export async function GET() {
  const { error } = await guardAdmin();
  if (error) return error;
  return NextResponse.json(await toursService.listTours());
}

export async function POST(request: Request) {
  const { error } = await guardAdmin();
  if (error) return error;
  try {
    const body = await request.json();
    const tour = await toursService.createTour(body);
    return NextResponse.json(tour, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create tour";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
