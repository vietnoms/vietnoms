import { RESTAURANT, SEO_DEFAULTS } from "@/lib/constants";

interface SchemaProps {
  schema: Record<string, unknown>;
}

function JsonLd({ schema }: SchemaProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

const DAY_RANGES: Record<string, string[]> = {
  "Monday - Thursday": ["Monday", "Tuesday", "Wednesday", "Thursday"],
  "Friday - Saturday": ["Friday", "Saturday"],
  Sunday: ["Sunday"],
};

/** "11:30 AM" -> "11:30", "7:00 PM" -> "19:00" */
function to24h(t: string): string {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(t.trim());
  if (!m) return t;
  let h = Number(m[1]) % 12;
  if (m[3].toUpperCase() === "PM") h += 12;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}

/** Opening hours derived from RESTAURANT.hours so the schema never drifts from the site. */
export function openingHoursSpecification() {
  return RESTAURANT.hours.map((h) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: DAY_RANGES[h.days] ?? [h.days],
    opens: to24h(h.open),
    closes: to24h(h.close),
  }));
}

export const RESTAURANT_ID = `${RESTAURANT.url}/#restaurant`;

export function RestaurantSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": RESTAURANT_ID,
    name: RESTAURANT.name,
    description: SEO_DEFAULTS.description,
    image: `${RESTAURANT.url}/images/og-image.jpg`,
    logo: `${RESTAURANT.url}/images/logo.png`,
    url: RESTAURANT.url,
    telephone: RESTAURANT.phone,
    email: RESTAURANT.email,
    priceRange: RESTAURANT.priceRange,
    servesCuisine: RESTAURANT.cuisine,
    address: {
      "@type": "PostalAddress",
      streetAddress: RESTAURANT.address.street,
      addressLocality: RESTAURANT.address.city,
      addressRegion: RESTAURANT.address.state,
      postalCode: RESTAURANT.address.zip,
      addressCountry: RESTAURANT.address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: RESTAURANT.geo.lat,
      longitude: RESTAURANT.geo.lng,
    },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${RESTAURANT.name}, ${RESTAURANT.address.full}`
    )}`,
    containedInPlace: {
      "@type": "Place",
      name: "SoFA Market",
      address: RESTAURANT.address.full,
    },
    sameAs: Object.values(RESTAURANT.social),
    openingHoursSpecification: openingHoursSpecification(),
    menu: `${RESTAURANT.url}/menu`,
    hasMenu: {
      "@type": "Menu",
      url: `${RESTAURANT.url}/menu`,
    },
    subjectOf: {
      "@type": "TVEpisode",
      name: "Coast to Coast Creations",
      episodeNumber: 5,
      partOfSeason: { "@type": "TVSeason", seasonNumber: 55 },
      partOfSeries: { "@type": "TVSeries", name: "Diners, Drive-Ins and Dives" },
    },
  };

  return <JsonLd schema={schema} />;
}

export function MenuPageSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: `${RESTAURANT.name} Menu`,
    url: `${RESTAURANT.url}/menu`,
    mainEntity: {
      "@type": "Restaurant",
      name: RESTAURANT.name,
    },
  };

  return <JsonLd schema={schema} />;
}

export function MenuItemSchema({
  name,
  description,
  image,
  price,
  slug,
}: {
  name: string;
  description: string;
  image: string | null;
  price: string;
  slug: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "MenuItem",
    name,
    description,
    image: image || `${RESTAURANT.url}/images/og-image.jpg`,
    url: `${RESTAURANT.url}/menu/${slug}`,
    offers: {
      "@type": "Offer",
      price: price.replace("$", ""),
      priceCurrency: "USD",
    },
  };

  return <JsonLd schema={schema} />;
}

export function ArticleSchema({
  title,
  description,
  image,
  datePublished,
  slug,
}: {
  title: string;
  description: string;
  image: string;
  datePublished: string;
  slug: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: image.startsWith("http") ? image : `${RESTAURANT.url}${image}`,
    datePublished,
    author: {
      "@type": "Organization",
      name: RESTAURANT.name,
    },
    publisher: {
      "@type": "Organization",
      name: RESTAURANT.name,
      logo: {
        "@type": "ImageObject",
        url: `${RESTAURANT.url}/images/logo.png`,
      },
    },
    mainEntityOfPage: `${RESTAURANT.url}/blog/${slug}`,
  };

  return <JsonLd schema={schema} />;
}

export function ServiceSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Vietnoms Catering",
    description:
      "Vietnamese catering for events in San Jose. Bun bowl bars, party platters, banh mi, and more.",
    provider: {
      "@type": "Restaurant",
      name: RESTAURANT.name,
      url: RESTAURANT.url,
    },
    areaServed: {
      "@type": "City",
      name: "San Jose",
    },
    url: `${RESTAURANT.url}/catering`,
  };

  return <JsonLd schema={schema} />;
}

export function BreadcrumbSchema({
  items,
}: {
  items: { name: string; url: string }[];
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return <JsonLd schema={schema} />;
}

export function FAQSchema({
  questions,
}: {
  questions: { question: string; answer: string }[];
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: q.answer,
      },
    })),
  };

  return <JsonLd schema={schema} />;
}
