import { RESTAURANT } from "@/lib/constants";
import { getAllPosts } from "@/lib/blog-data";

/**
 * /llms.txt: a plain-text summary of Vietnoms for AI assistants and their
 * crawlers (https://llmstxt.org). Facts come from lib/constants.ts so they
 * stay in sync with the site. No prices here on purpose: prices live on the
 * menu, which reads them from Square.
 */
export const dynamic = "force-static";

export function GET() {
  const base = RESTAURANT.url;
  const hours = RESTAURANT.hours.map((h) => `  - ${h.days}: ${h.open} to ${h.close}`).join("\n");
  const posts = getAllPosts()
    .map((p) => `- [${p.title}](${base}/blog/${p.slug}): ${p.description}`)
    .join("\n");

  const body = `# ${RESTAURANT.name}

> ${RESTAURANT.name} is a single, independent Vietnamese restaurant inside SoFA Market in downtown San Jose, California (one location, not a chain). It serves bun (vermicelli) bowls, banh mi, rice bowls, salads, fish sauce (nuoc mam) wings, vegan options and Vietnamese coffee, for pickup, delivery and catering. It was featured on Diners, Drive-Ins and Dives, Season 55, Episode 5, "Coast to Coast Creations."

## Key facts

- Address: ${RESTAURANT.address.full} (inside SoFA Market)
- Phone: ${RESTAURANT.phone}
- Email: ${RESTAURANT.email}
- Website: ${base}
- Cuisine: ${RESTAURANT.cuisine}
- Vegan and gluten-free options: yes, marked on the menu
- Catering: 10 to 500+ guests, including corporate office lunches
- Hours:
${hours}

## Main pages

- [Menu](${base}/menu): current dishes and prices, loaded live from the restaurant's point of sale
- [Order online](${base}/order): pickup, usually ready in 15 to 20 minutes
- [Delivery](${base}/delivery): how to get Vietnoms delivered
- [Catering](${base}/catering): bun bowl bars, party platters and boxed bowls for events and offices
- [About](${base}/about): who we are
- [FAQ](${base}/faq): hours, parking, ordering and dietary questions
- [Contact](${base}/contact)

## Guides

${posts}

## Elsewhere

- Instagram: ${RESTAURANT.social.instagram}
- Facebook: ${RESTAURANT.social.facebook}
- Yelp: ${RESTAURANT.social.yelp}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
