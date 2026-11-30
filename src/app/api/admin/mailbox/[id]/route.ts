import { NextResponse } from "next/server";
import { guardAdmin } from "@backend/auth";
import { mailboxService } from "@backend";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { error } = await guardAdmin();
  if (error) return error;
  const { id } = await params;
  const message = await mailboxService.getMessage(id);
  if (!message) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (message.status === "new") {
    await mailboxService.markMessage(id, "read");
    message.status = "read";
  }
  return NextResponse.json(message);
}

export async function PATCH(request: Request, { params }: Params) {
  const { error } = await guardAdmin();
  if (error) return error;
  const { id } = await params;
  try {
    const body = await request.json();
    if (body.reply || body.body) {
      const result = await mailboxService.replyToMessage(id, {
        subject: body.subject,
        body: body.body || body.reply,
      });
      return NextResponse.json(result);
    }
    if (body.status || typeof body.starred === "boolean") {
      const message = await mailboxService.updateMessage(id, {
        status: body.status,
        starred: body.starred,
      });
      return NextResponse.json({ message });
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
    await mailboxService.deleteMessage(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
