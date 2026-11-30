import { NextResponse } from "next/server";
import { guardAdmin } from "@backend/auth";
import { mailboxService } from "@backend";

export async function GET(request: Request) {
  const { error } = await guardAdmin();
  if (error) return error;
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || undefined;
  const source = searchParams.get("source") || undefined;
  const [messages, counts] = await Promise.all([
    mailboxService.listMessages({ status, source }),
    mailboxService.getMailboxCounts(),
  ]);
  return NextResponse.json({ messages, counts });
}
