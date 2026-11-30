import { NextResponse } from "next/server";
import { bookingsService } from "@backend";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const booking = await bookingsService.createBooking(body);
    return NextResponse.json(
      { ok: true, id: booking.id },
      { status: 201 },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not submit booking";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
