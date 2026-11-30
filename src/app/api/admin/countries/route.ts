import { NextResponse } from "next/server";
import { guardAdmin } from "@backend/auth";
import { countriesService } from "@backend";

export async function GET() {
  const { error } = await guardAdmin();
  if (error) return error;
  return NextResponse.json(await countriesService.listCountries());
}

export async function POST(request: Request) {
  const { error } = await guardAdmin();
  if (error) return error;
  try {
    const body = await request.json();
    const country = await countriesService.createCountry(body);
    return NextResponse.json(country, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create country";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  const { error } = await guardAdmin();
  if (error) return error;
  try {
    const body = await request.json();
    return NextResponse.json(await countriesService.updateCountry(body));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not update country";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
