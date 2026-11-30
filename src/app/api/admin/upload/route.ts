import { NextResponse } from "next/server";
import { guardAdmin } from "@backend/auth";
import { importImageFromUrl, saveUploadedFile } from "@backend/services/upload";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { error } = await guardAdmin();
  if (error) return error;

  try {
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("file");
      const category = String(form.get("category") || "uploads");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
      }
      const result = await saveUploadedFile(file, category);
      return NextResponse.json(result, { status: 201 });
    }

    const body = await request.json();
    if (body?.url) {
      const result = await importImageFromUrl(String(body.url), String(body.category || "uploads"));
      return NextResponse.json(result, { status: 201 });
    }

    return NextResponse.json(
      { error: "Send a file (multipart) or { url } JSON" },
      { status: 400 },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
