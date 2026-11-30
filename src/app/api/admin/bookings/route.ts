import { NextResponse } from "next/server";
import { guardAdmin } from "@backend/auth";
import { bookingsService } from "@backend";

export async function GET() {
  const { error } = await guardAdmin();
  if (error) return error;
  return NextResponse.json(await bookingsService.listBookings());
}
