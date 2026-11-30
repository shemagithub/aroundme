import { NextResponse } from "next/server";
import { mailboxService } from "@backend";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = await mailboxService.createContactMessage(body);
    return NextResponse.json(
      { ok: true, id: message.id },
      { status: 201 },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not send message";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
