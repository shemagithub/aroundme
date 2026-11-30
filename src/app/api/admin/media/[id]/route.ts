import { NextResponse } from "next/server";
import { guardAdmin } from "@backend/auth";
import { mediaService } from "@backend";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  const { error } = await guardAdmin();
  if (error) return error;
  const { id } = await params;
  try {
    const body = await request.json();
    return NextResponse.json(await mediaService.updateMedia(id, body));
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Could not update media" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { error } = await guardAdmin();
  if (error) return error;
  const { id } = await params;
  try {
    return NextResponse.json(await mediaService.deleteMedia(id));
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Could not delete media" }, { status: 500 });
  }
}
