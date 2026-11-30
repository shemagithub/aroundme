export type BlogBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "image"; src: string; alt: string };

const IMAGE_RE = /^!\[([^\]]*)\]\(([^)]+)\)$/;
const HEADING_RE = /^#{1,3}\s+(.+)$/;

export function parseBlogBody(raw: string | string[] | unknown): BlogBlock[] {
  const text =
    typeof raw === "string"
      ? raw
      : Array.isArray(raw)
        ? (raw as unknown[]).map(String).join("\n\n")
        : "";

  return text
    .split(/\n\n+/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const image = chunk.match(IMAGE_RE);
      if (image) {
        return { type: "image" as const, alt: image[1] || "Image", src: image[2].trim() };
      }
      const heading = chunk.match(HEADING_RE);
      if (heading) {
        return { type: "heading" as const, text: heading[1].trim() };
      }
      return { type: "paragraph" as const, text: chunk };
    });
}

export function bodyToEditorText(body: string[] | unknown): string {
  if (typeof body === "string") return body;
  if (Array.isArray(body)) return (body as unknown[]).map(String).join("\n\n");
  return "";
}

export function editorTextToBody(text: string): string[] {
  return text
    .split(/\n\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function insertImageMarkdown(text: string, src: string, alt = "Image") {
  const block = `![${alt}](${src})`;
  const trimmed = text.trim();
  return trimmed ? `${trimmed}\n\n${block}\n\n` : `${block}\n\n`;
}
