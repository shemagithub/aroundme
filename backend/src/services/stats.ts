import { prisma } from "../db";

export async function getAdminStats() {
  const [
    tours,
    news,
    media,
    countries,
    publishedTours,
    publishedNews,
    bookings,
    newBookings,
    mailboxUnread,
  ] = await Promise.all([
    prisma.tour.count(),
    prisma.newsArticle.count(),
    prisma.mediaAsset.count(),
    prisma.country.count(),
    prisma.tour.count({ where: { published: true } }),
    prisma.newsArticle.count({ where: { published: true } }),
    prisma.bookingRequest.count(),
    prisma.bookingRequest.count({ where: { status: "new" } }),
    prisma.inboxMessage.count({ where: { status: "new" } }),
  ]);

  return {
    tours,
    news,
    media,
    countries,
    publishedTours,
    publishedNews,
    bookings,
    newBookings,
    mailboxUnread,
  };
}
