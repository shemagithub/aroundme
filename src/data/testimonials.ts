export type Testimonial = {
  id: string;
  name: string;
  from: string;
  quote: string;
  tour: string;
  rating: number;
};

export const testimonials: Testimonial[] = [
  {
    id: "1",
    name: "Amelia R.",
    from: "London, UK",
    quote:
      "The gorilla trek felt intimate and well paced. Guides handled permits, pacing, and lodge transfers without friction.",
    tour: "Volcanoes National Park",
    rating: 5,
  },
  {
    id: "2",
    name: "Jonas K.",
    from: "Berlin, DE",
    quote:
      "Serengeti to Zanzibar in one itinerary — wildlife mornings, ocean evenings. Exactly the East Africa arc I wanted.",
    tour: "Serengeti Plains",
    rating: 5,
  },
  {
    id: "3",
    name: "Priya S.",
    from: "Singapore",
    quote:
      "Murchison boat safari was the highlight. Clear briefings, safe craft, and incredible Nile wildlife density.",
    tour: "Murchison Falls",
    rating: 5,
  },
];
