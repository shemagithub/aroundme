import { NextResponse } from "next/server";
import { guardAdmin } from "@backend/auth";
import { toursService } from "@backend";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  const { error } = await guardAdmin();
  if (error) return error;
  const { id } = await params;
  try {
    const body = await request.json();
    return NextResponse.json(await toursService.updateTour(id, body));
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Could not update tour" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { error } = await guardAdmin();
  if (error) return error;
  const { id } = await params;
  try {
    return NextResponse.json(await toursService.deleteTour(id));
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Could not delete tour" }, { status: 500 });
  }
}
