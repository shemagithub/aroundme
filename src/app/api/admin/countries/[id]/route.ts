import { NextResponse } from "next/server";
import { guardAdmin } from "@backend/auth";
import { countriesService } from "@backend";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Params) {
  const { error } = await guardAdmin();
  if (error) return error;
  const { id } = await params;

  try {
    return NextResponse.json(await countriesService.deleteCountry(id));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not delete country";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
