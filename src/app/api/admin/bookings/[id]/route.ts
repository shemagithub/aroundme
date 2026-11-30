import { NextResponse } from "next/server";
import { guardAdmin } from "@backend/auth";
import { bookingsService } from "@backend";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { error } = await guardAdmin();
  if (error) return error;
  const { id } = await params;
  const booking = await bookingsService.getBooking(id);
  if (!booking) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(booking);
}

export async function PATCH(request: Request, { params }: Params) {
  const { error } = await guardAdmin();
  if (error) return error;
  const { id } = await params;
  try {
    const body = await request.json();
    if (body.reply || body.body) {
      const result = await bookingsService.replyToBooking(id, {
        subject: body.subject,
        body: body.body || body.reply,
      });
      return NextResponse.json(result);
    }
    if (body.status) {
      const booking = await bookingsService.updateBookingStatus(id, body.status);
      return NextResponse.json({ booking });
    }
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { error } = await guardAdmin();
  if (error) return error;
  const { id } = await params;
  try {
    await bookingsService.deleteBooking(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
