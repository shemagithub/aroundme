import { prisma } from "../db";

function requireString(value: unknown, label: string) {
  const text = String(value ?? "").trim();
  if (!text) throw new Error(`${label} is required`);
  return text;
}

function parseStartDate(value: unknown) {
  const raw = String(value ?? "").trim();
  if (!raw) throw new Error("Start date is required");
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) throw new Error("Invalid start date");
  return date;
}

export async function listBookings() {
  return prisma.bookingRequest.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getBooking(id: string) {
  return prisma.bookingRequest.findUnique({ where: { id } });
}

export async function createBooking(input: Record<string, unknown>) {
  const name = requireString(input.name, "Name");
  const email = requireString(input.email, "Email").toLowerCase();
  const tourId = requireString(input.tourId, "Tour");
  const tourName = requireString(input.tourName || input.tourId, "Tour name");
  const startDate = parseStartDate(input.startDate);
  const guests = Math.max(1, Math.min(20, Number(input.guests) || 1));
  const phone = String(input.phone || "").trim();
  const notes = String(input.notes || "").trim();
  const countryName = String(input.countryName || "").trim();
  const estimateUsd = Math.max(0, Math.round(Number(input.estimateUsd) || 0));

  const booking = await prisma.bookingRequest.create({
    data: {
      name,
      email,
      phone,
      tourId,
      tourName,
      countryName,
      guests,
      startDate,
      notes,
      estimateUsd,
      status: "new",
    },
  });

  const startLabel = startDate.toISOString().slice(0, 10);
  await prisma.inboxMessage.create({
    data: {
      name,
      email,
      subject: `Booking request · ${tourName}`,
      destination: countryName || "East Africa",
      body: [
        `New booking request from ${name}.`,
        ``,
        `Tour: ${tourName}`,
        countryName ? `Country: ${countryName}` : null,
        `Travelers: ${guests}`,
        `Preferred start: ${startLabel}`,
        estimateUsd ? `Estimate: $${estimateUsd}` : null,
        phone ? `Phone: ${phone}` : null,
        notes ? `Notes: ${notes}` : null,
      ]
        .filter(Boolean)
        .join("\n"),
      source: "booking",
      status: "new",
      bookingId: booking.id,
    },
  });

  return booking;
}

export async function updateBookingStatus(id: string, status: string) {
  const allowed = new Set(["new", "reviewed", "replied", "archived"]);
  if (!allowed.has(status)) throw new Error("Invalid status");
  return prisma.bookingRequest.update({
    where: { id },
    data: { status },
  });
}

export async function replyToBooking(
  id: string,
  input: { subject?: string; body?: string },
) {
  const booking = await prisma.bookingRequest.findUnique({ where: { id } });
  if (!booking) throw new Error("Booking not found");

  const subject =
    String(input.subject || "").trim() ||
    `Re: Your booking request — ${booking.tourName}`;
  const body = requireString(input.body, "Reply message");

  const updated = await prisma.bookingRequest.update({
    where: { id },
    data: {
      status: "replied",
      replySubject: subject,
      replyBody: body,
      repliedAt: new Date(),
    },
  });

  await prisma.inboxMessage.updateMany({
    where: { bookingId: id },
    data: {
      status: "replied",
      replySubject: subject,
      replyBody: body,
      repliedAt: new Date(),
    },
  });

  const mailto = buildMailto(booking.email, subject, body);
  return { booking: updated, mailto };
}

export async function deleteBooking(id: string) {
  await prisma.inboxMessage.deleteMany({ where: { bookingId: id } });
  return prisma.bookingRequest.delete({ where: { id } });
}

export function buildMailto(to: string, subject: string, body: string) {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
