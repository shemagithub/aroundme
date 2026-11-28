export type TourSpot = {
  id: string;
  name: string;
  location: string;
  image: string;
  tag: string;
  priceFrom: number;
  duration: string;
  rating: number;
  reviews: number;
  difficulty: "Easy" | "Moderate" | "Challenging";
  bestSeason: string;
  groupSize: string;
  highlights: string[];
  summary: string;
};

export type Country = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  heroImage: string;
  accent: string;
  tours: TourSpot[];
};

export const countries: Country[] = [
  {
    id: "rwanda",
    name: "Rwanda",
    tagline: "Land of a Thousand Hills",
    description:
      "Misty volcanic peaks, emerald tea terraces, and the rare mountain gorilla — Rwanda is East Africa’s most intimate wilderness.",
    heroImage: "/images/rwanda/hero.jpg",
    accent: "#2d6a4f",
    tours: [
      {
        id: "rwanda-volcanoes",
        name: "Volcanoes National Park",
        location: "Musanze, Rwanda",
        image: "/images/rwanda/volcanoes.jpg",
        tag: "Gorilla trek",
        priceFrom: 1890,
        duration: "2–3 days",
        rating: 4.9,
        reviews: 312,
        difficulty: "Moderate",
        bestSeason: "Jun–Sep · Dec–Feb",
        groupSize: "Max 8",
        highlights: ["Mountain gorilla permit", "Expert trackers", "Lodge stay"],
        summary:
          "Track mountain gorillas through bamboo mist with certified guides and return to a highland lodge by evening.",
      },
      {
        id: "rwanda-kivu",
        name: "Lake Kivu Shore",
        location: "Rubavu, Rwanda",
        image: "/images/rwanda/kivu.jpg",
        tag: "Lakeside",
        priceFrom: 640,
        duration: "2 days",
        rating: 4.7,
        reviews: 188,
        difficulty: "Easy",
        bestSeason: "Year-round",
        groupSize: "Private / small",
        highlights: ["Sunset canoe", "Coffee tasting", "Shore walks"],
        summary:
          "Slow lakeside days on Kivu with canoeing, shoreline cafés, and soft green hills at golden hour.",
      },
      {
        id: "rwanda-nyungwe",
        name: "Nyungwe Canopy",
        location: "Nyungwe Forest",
        image: "/images/rwanda/nyungwe.jpg",
        tag: "Rainforest",
        priceFrom: 920,
        duration: "2 days",
        rating: 4.8,
        reviews: 146,
        difficulty: "Moderate",
        bestSeason: "Jun–Sep",
        groupSize: "Max 10",
        highlights: ["Canopy walkway", "Chimpanzee trek", "Birding"],
        summary:
          "Walk above the rainforest canopy and search for chimpanzees in one of Africa’s oldest forests.",
      },
      {
        id: "rwanda-kigali",
        name: "Kigali City Pulse",
        location: "Kigali, Rwanda",
        image: "/images/rwanda/kigali.jpg",
        tag: "Culture",
        priceFrom: 280,
        duration: "1 day",
        rating: 4.6,
        reviews: 254,
        difficulty: "Easy",
        bestSeason: "Year-round",
        groupSize: "Flexible",
        highlights: ["City markets", "Memorial visit", "Food trail"],
        summary:
          "A guided city day covering design, food, and living history in East Africa’s cleanest capital.",
      },
      {
        id: "rwanda-akagera",
        name: "Akagera Safari",
        location: "Eastern Province",
        image: "/images/rwanda/akagera.jpg",
        tag: "Big Five",
        priceFrom: 1150,
        duration: "2–3 days",
        rating: 4.8,
        reviews: 201,
        difficulty: "Easy",
        bestSeason: "Jun–Oct",
        groupSize: "Max 6",
        highlights: ["Big Five drives", "Boat safari", "Night sounds"],
        summary:
          "Classic game drives and a lake cruise in Rwanda’s recovering Big Five wilderness.",
      },
    ],
  },
  {
    id: "uganda",
    name: "Uganda",
    tagline: "The Pearl of Africa",
    description:
      "Source of the Nile, thunderous waterfalls, and chimpanzee forests — Uganda rewards every traveler who wanders inland.",
    heroImage: "/images/uganda/hero.jpg",
    accent: "#40916c",
    tours: [
      {
        id: "uganda-bwindi",
        name: "Bwindi Impenetrable",
        location: "Kanungu, Uganda",
        image: "/images/uganda/bwindi.jpg",
        tag: "Primates",
        priceFrom: 1490,
        duration: "2–3 days",
        rating: 4.9,
        reviews: 278,
        difficulty: "Challenging",
        bestSeason: "Jun–Aug · Dec–Feb",
        groupSize: "Max 8",
        highlights: ["Gorilla family trek", "Forest lodge", "Community walk"],
        summary:
          "Deep-forest gorilla tracking in Bwindi with community guides and lodge nights on the edge of the jungle.",
      },
      {
        id: "uganda-murchison",
        name: "Murchison Falls",
        location: "Northwest Uganda",
        image: "/images/uganda/murchison.jpg",
        tag: "Waterfall",
        priceFrom: 980,
        duration: "3 days",
        rating: 4.7,
        reviews: 219,
        difficulty: "Easy",
        bestSeason: "Dec–Feb · Jun–Sep",
        groupSize: "Max 6",
        highlights: ["Nile boat safari", "Falls viewpoint", "Game drives"],
        summary:
          "Feel the Nile force through the gorge, then cruise for hippos, crocs, and birds below the falls.",
      },
      {
        id: "uganda-queen",
        name: "Queen Elizabeth Park",
        location: "Kasese, Uganda",
        image: "/images/uganda/queen.jpg",
        tag: "Safari",
        priceFrom: 1050,
        duration: "3 days",
        rating: 4.7,
        reviews: 167,
        difficulty: "Easy",
        bestSeason: "Jun–Sep",
        groupSize: "Max 6",
        highlights: ["Kazinga Channel", "Tree-climbing lions", "Crater lakes"],
        summary:
          "Savannah and waterway safari where elephants, birds, and lions share crater-lake country.",
      },
      {
        id: "uganda-bunyonyi",
        name: "Lake Bunyonyi",
        location: "Kabale, Uganda",
        image: "/images/uganda/bunyonyi.jpg",
        tag: "Islands",
        priceFrom: 520,
        duration: "2 days",
        rating: 4.6,
        reviews: 134,
        difficulty: "Easy",
        bestSeason: "Year-round",
        groupSize: "Private",
        highlights: ["Island hopping", "Canoe sunset", "Hill terraces"],
        summary:
          "One of Africa’s deepest lakes — quiet islands, canoe trails, and terraced hills for a soft reset.",
      },
      {
        id: "uganda-jinja",
        name: "Source of the Nile",
        location: "Jinja, Uganda",
        image: "/images/uganda/jinja.jpg",
        tag: "Adventure",
        priceFrom: 450,
        duration: "1–2 days",
        rating: 4.8,
        reviews: 301,
        difficulty: "Moderate",
        bestSeason: "Year-round",
        groupSize: "Flexible",
        highlights: ["Whitewater rafting", "Nile source", "Bungee option"],
        summary:
          "Adventure capital energy at the Nile’s source — raft, ride, or ease into riverside cafés.",
      },
    ],
  },
  {
    id: "tanzania",
    name: "Tanzania",
    tagline: "Serengeti to Zanzibar",
    description:
      "From Kilimanjaro’s snowy crown to spice-scented Zanzibar shores — Tanzania holds East Africa’s grandest journeys.",
    heroImage: "/images/tanzania/hero.jpg",
    accent: "#d4a373",
    tours: [
      {
        id: "tanzania-serengeti",
        name: "Serengeti Plains",
        location: "Northern Circuit",
        image: "/images/tanzania/serengeti.jpg",
        tag: "Safari",
        priceFrom: 2450,
        duration: "4–6 days",
        rating: 4.9,
        reviews: 421,
        difficulty: "Easy",
        bestSeason: "Jun–Oct · Jan–Mar",
        groupSize: "Max 6",
        highlights: ["Migration window", "Big cat focus", "Tented camp"],
        summary:
          "Wide-open plains safari timed for wildlife density, predator action, and night under the stars.",
      },
      {
        id: "tanzania-ngorongoro",
        name: "Ngorongoro Crater",
        location: "Arusha Region",
        image: "/images/tanzania/ngorongoro.jpg",
        tag: "Crater",
        priceFrom: 1680,
        duration: "2–3 days",
        rating: 4.8,
        reviews: 356,
        difficulty: "Easy",
        bestSeason: "Jun–Oct",
        groupSize: "Max 6",
        highlights: ["Crater floor drive", "Rim lodge", "Flamingo lakes"],
        summary:
          "Descend into a volcanic caldera packed with wildlife — one of Earth’s densest safari stages.",
      },
      {
        id: "tanzania-zanzibar",
        name: "Zanzibar Beaches",
        location: "Unguja Island",
        image: "/images/tanzania/zanzibar.jpg",
        tag: "Beach",
        priceFrom: 890,
        duration: "3–5 days",
        rating: 4.7,
        reviews: 512,
        difficulty: "Easy",
        bestSeason: "Jun–Oct · Dec–Mar",
        groupSize: "Flexible",
        highlights: ["Spice tour", "Stone Town", "Dhow sunset"],
        summary:
          "Turquoise recovery days after safari — spice farms, Stone Town alleys, and soft ocean light.",
      },
      {
        id: "tanzania-kilimanjaro",
        name: "Kilimanjaro Summit",
        location: "Moshi, Tanzania",
        image: "/images/tanzania/kilimanjaro.jpg",
        tag: "Climb",
        priceFrom: 2650,
        duration: "6–8 days",
        rating: 4.8,
        reviews: 289,
        difficulty: "Challenging",
        bestSeason: "Jan–Mar · Jun–Oct",
        groupSize: "Max 10",
        highlights: ["Machame / Lemosho", "Porter team", "Summit dawn"],
        summary:
          "Guided high-altitude ascent with acclimatization pacing and a full support crew to Uhuru Peak.",
      },
      {
        id: "tanzania-nyerere",
        name: "Nyerere Reserve",
        location: "Southern Tanzania",
        image: "/images/tanzania/nyerere.jpg",
        tag: "Wilderness",
        priceFrom: 1980,
        duration: "4 days",
        rating: 4.7,
        reviews: 98,
        difficulty: "Moderate",
        bestSeason: "Jun–Oct",
        groupSize: "Max 6",
        highlights: ["Boat & drive", "Low crowds", "River camps"],
        summary:
          "Remote southern wilderness with boat safaris, walking options, and far fewer vehicles.",
      },
    ],
  },
];

export type TourWithCountry = TourSpot & {
  countryId: string;
  countryName: string;
  accent: string;
};

export function getAllTours(): TourWithCountry[] {
  return countries.flatMap((country) =>
    country.tours.map((tour) => ({
      ...tour,
      countryId: country.id,
      countryName: country.name,
      accent: country.accent,
    })),
  );
}

export function getTourById(id: string): TourWithCountry | undefined {
  return getAllTours().find((tour) => tour.id === id);
}

export function formatUsd(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
