export const RESTAURANT = {
  name: "Vietnoms",
  tagline: "Authentic Vietnamese Cuisine",
  description:
    "Bun bowls, banh mi, wings, Vietnamese coffee & more. Order online for pickup or delivery.",
  phone: "(408) 827-5812",
  email: "catering@vietnoms.com",
  address: {
    street: "387 S 1st St, Ste 121",
    city: "San Jose",
    state: "CA",
    zip: "95113",
    country: "US",
    full: "387 S 1st St, Ste 121, San Jose, CA 95113",
  },
  geo: {
    lat: 37.3303,
    lng: -121.8864,
  },
  priceRange: "$$",
  cuisine: "Vietnamese",
  // Canonical host. vietnoms.com redirects here (308), so every canonical,
  // sitemap and schema URL must use www to avoid pointing search engines at a redirect.
  url: "https://www.vietnoms.com",
  // Square online ordering link (Cash App), matching the in-store kiosk ordering flow.
  // Points at the base ordering page so the customer can choose delivery and enter
  // their address themselves — the /delivery path only resolves once that's done.
  orderDeliveryUrl: "https://cash.app/$vietnoms/",
  hours: [
    { days: "Monday - Thursday", open: "11:30 AM", close: "7:00 PM" },
    { days: "Friday - Saturday", open: "11:30 AM", close: "8:00 PM" },
    { days: "Sunday", open: "11:30 AM", close: "7:00 PM" },
  ],
  social: {
    instagram: "https://www.instagram.com/vietnoms_sj",
    facebook: "https://www.facebook.com/profile.php?id=61577007672732",
    yelp: "https://yelp.com/biz/vietnoms-san-jose",
  },
} as const;

export const SEO_DEFAULTS = {
  title: "Vietnoms | Vietnamese Restaurant in San Jose | Bun Bowls, Banh Mi & More",
  description:
    "Authentic Vietnamese cuisine in San Jose. Bun bowls, banh mi, wings, Vietnamese coffee & more. Order online for pickup or delivery.",
  ogImage: "/images/og-image.jpg",
  twitterHandle: "@vietnoms",
} as const;
