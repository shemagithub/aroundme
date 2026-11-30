import { prisma } from "../db";
import { buildMailto } from "./bookings";

function requireString(value: unknown, label: string) {
  const text = String(value ?? "").trim();
  if (!text) throw new Error(`${label} is required`);
  return text;
}

export async function listMessages(filter?: { status?: string; source?: string }) {
  return prisma.inboxMessage.findMany({
    where: {
      ...(filter?.status ? { status: filter.status } : {}),
      ...(filter?.source ? { source: filter.source } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      booking: {
        select: {
          id: true,
          tourName: true,
          guests: true,
          startDate: true,
          estimateUsd: true,
          status: true,
        },
      },
    },
  });
}

export async function getMessage(id: string) {
  return prisma.inboxMessage.findUnique({
    where: { id },
    include: {
      booking: true,
    },
  });
}

export async function createContactMessage(input: Record<string, unknown>) {
  const name = requireString(input.name, "Name");
  const email = requireString(input.email, "Email").toLowerCase();
  const body = requireString(input.message || input.body, "Message");
  const destination = String(input.destination || "").trim();
  const subject =
    String(input.subject || "").trim() ||
    (destination ? `Travel inquiry · ${destination}` : "Travel inquiry");

  return prisma.inboxMessage.create({
    data: {
      name,
      email,
      subject,
      destination,
      body,
      source: "contact",
      status: "new",
    },
  });
}

export async function markMessage(id: string, status: string) {
  const allowed = new Set(["new", "read", "replied", "archived"]);
  if (!allowed.has(status)) throw new Error("Invalid status");
  return prisma.inboxMessage.update({
    where: { id },
    data: { status },
  });
}

export async function updateMessage(
  id: string,
  input: { status?: string; starred?: boolean },
) {
  const data: { status?: string; starred?: boolean } = {};
  if (typeof input.starred === "boolean") data.starred = input.starred;
  if (input.status) {
    const allowed = new Set(["new", "read", "replied", "archived"]);
    if (!allowed.has(input.status)) throw new Error("Invalid status");
    data.status = input.status;
  }
  if (!Object.keys(data).length) throw new Error("Nothing to update");
  return prisma.inboxMessage.update({ where: { id }, data });
}

export async function replyToMessage(
  id: string,
  input: { subject?: string; body?: string },
) {
  const message = await prisma.inboxMessage.findUnique({ where: { id } });
  if (!message) throw new Error("Message not found");

  const subject =
    String(input.subject || "").trim() ||
    (message.subject.startsWith("Re:")
      ? message.subject
      : `Re: ${message.subject || "Your message"}`);
  const body = requireString(input.body, "Reply message");

  const updated = await prisma.inboxMessage.update({
    where: { id },
    data: {
      status: "replied",
      replySubject: subject,
      replyBody: body,
      repliedAt: new Date(),
    },
  });

  if (message.bookingId) {
    await prisma.bookingRequest.update({
      where: { id: message.bookingId },
      data: {
        status: "replied",
        replySubject: subject,
        replyBody: body,
        repliedAt: new Date(),
      },
    });
  }

  const mailto = buildMailto(message.email, subject, body);
  return { message: updated, mailto };
}

export async function deleteMessage(id: string) {
  return prisma.inboxMessage.delete({ where: { id } });
}

export async function getMailboxCounts() {
  const [total, unread, bookings, contacts, replied, archived, starred] =
    await Promise.all([
      prisma.inboxMessage.count({ where: { status: { not: "archived" } } }),
      prisma.inboxMessage.count({ where: { status: "new" } }),
      prisma.inboxMessage.count({ where: { source: "booking" } }),
      prisma.inboxMessage.count({ where: { source: "contact" } }),
      prisma.inboxMessage.count({ where: { status: "replied" } }),
      prisma.inboxMessage.count({ where: { status: "archived" } }),
      prisma.inboxMessage.count({ where: { starred: true } }),
    ]);
  return { total, unread, bookings, contacts, replied, archived, starred };
}
