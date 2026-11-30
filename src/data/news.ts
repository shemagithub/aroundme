export type NewsArticle = {
  id: string;
  title: string;
  excerpt: string;
  country: "Rwanda" | "Uganda" | "Tanzania";
  date: string;
  tag: string;
  image: string;
  readMinutes: number;
  relatedTourId?: string;
  body: string[];
};

export const newsArticles: NewsArticle[] = [
  {
    id: "gorilla-season",
    title: "Gorilla trekking season opens in Volcanoes National Park",
    excerpt:
      "Rwanda’s highland trails are at their greenest. Permits for small guided groups are now available through peak mist season.",
    country: "Rwanda",
    date: "2026-11-02",
    tag: "Wildlife",
    image: "/images/rwanda/volcanoes.jpg",
    readMinutes: 4,
    relatedTourId: "rwanda-volcanoes",
    body: [
      "The mist season is one of the most atmospheric windows to trek in Volcanoes National Park. Trails stay green, groups remain small, and trackers know how to pace climbs for first-time visitors.",
      "Permits should be secured early. Peniel-Que Travels handles allocation, lodge timing, and briefing so you arrive with clear expectations on fitness, weather layers, and photography rules.",
      "Most guests pair a gorilla day with a quiet night near Musanze, then continue to Lake Kivu or Akagera if they want lakeside recovery or a classic safari finish.",
    ],
  },
  {
    id: "nile-adventure",
    title: "Jinja launches new Nile source adventure circuits",
    excerpt:
      "From gentle kayaking to whitewater runs, Uganda’s adventure capital adds guided half-day routes for first-time visitors.",
    country: "Uganda",
    date: "2026-10-24",
    tag: "Adventure",
    image: "/images/uganda/jinja.jpg",
    readMinutes: 3,
    relatedTourId: "uganda-jinja",
    body: [
      "Jinja has always been East Africa’s adventure hub. New half-day circuits now make the Nile source easier for travelers who want thrills without a full expedition schedule.",
      "Options range from calm kayaking near the source marker to guided whitewater sections with safety kayakers and clear swim-out points.",
      "If you are combining Jinja with safari days, place it at the end of your Uganda route so you can reset in riverside cafés after park drives.",
    ],
  },
  {
    id: "serengeti-migration",
    title: "Great Migration gathers on the southern Serengeti",
    excerpt:
      "Calving season draws herds across the plains — the best weeks for dramatic wildlife viewing in northern Tanzania.",
    country: "Tanzania",
    date: "2026-10-18",
    tag: "Safari",
    image: "/images/tanzania/serengeti.jpg",
    readMinutes: 5,
    relatedTourId: "tanzania-serengeti",
    body: [
      "When calving peaks on the southern plains, predator activity rises and sightings become denser. This is one of the most cinematic chapters of the migration year.",
      "A well-timed Serengeti stay usually includes early game drives, flexible picnic routing, and a night under canvas where the sky feels endless.",
      "Many travelers continue to Ngorongoro for a crater day, then fly to Zanzibar for beach recovery — a classic Tanzania arc that still works beautifully.",
    ],
  },
  {
    id: "kivu-shore",
    title: "Lake Kivu shore lodges refresh for lakeside escapes",
    excerpt:
      "Quiet coves near Rubavu open refreshed stays with canoeing, coffee tastings, and sunset hill walks.",
    country: "Rwanda",
    date: "2026-10-09",
    tag: "Stay",
    image: "/images/rwanda/kivu.jpg",
    readMinutes: 3,
    relatedTourId: "rwanda-kivu",
    body: [
      "Lake Kivu is Rwanda’s soft landing after highland treks. Refreshed shore lodges now lean into canoe mornings, coffee stops, and unhurried sunset walks.",
      "It is an ideal two-night pause between Volcanoes and Kigali, or a standalone lakeside weekend if you want scenery without a packed safari clock.",
      "Ask for a west-facing room if golden hour light matters to you — the water mirrors the hills as the day cools.",
    ],
  },
  {
    id: "murchison-falls",
    title: "Boat safaris return to the base of Murchison Falls",
    excerpt:
      "River guides report strong wildlife sightings along the Nile corridor beneath Uganda’s thundering gorge.",
    country: "Uganda",
    date: "2026-09-28",
    tag: "Nature",
    image: "/images/uganda/murchison.jpg",
    readMinutes: 4,
    relatedTourId: "uganda-murchison",
    body: [
      "The boat channel below Murchison Falls is back to strong form: hippos, crocs, kingfishers, and the roar of water forcing through the gorge.",
      "Combine a river cruise with a topside viewpoint walk and a game drive on the northern bank for a complete Murchison day.",
      "This remains one of Uganda’s clearest value safaris — dramatic scenery, reliable wildlife, and logistics that are easy to sequence from Kampala or Entebbe.",
    ],
  },
  {
    id: "zanzibar-spice",
    title: "Zanzibar spice routes meet beach days on Unguja",
    excerpt:
      "Morning farm walks, afternoon dhow sails — Tanzania’s island classic still pairs culture and coastline perfectly.",
    country: "Tanzania",
    date: "2026-09-15",
    tag: "Coast",
    image: "/images/tanzania/zanzibar.jpg",
    readMinutes: 3,
    relatedTourId: "tanzania-zanzibar",
    body: [
      "A good Zanzibar finish is simple: spice farm in the morning, Stone Town lanes at lunch, and a dhow sail as the light softens.",
      "East-coast beaches suit longer swims; the west side shines for sunsets. Your Peniel-Que Travels desk can match lodge style to the pace you want.",
      "Book beach days after safari or Kilimanjaro so the island feels like recovery, not another checklist.",
    ],
  },
];

export function getArticleById(id: string) {
  return newsArticles.find((article) => article.id === id);
}
