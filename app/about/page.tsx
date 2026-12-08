import type { Metadata } from "next";
import { BreadcrumbSchema } from "@/components/schema-markup";
import { RESTAURANT } from "@/lib/constants";
import { getAllContent } from "@/lib/db/site-content";

export const metadata: Metadata = {
  title: "About Vietnoms | Vietnamese Restaurant in SoFA Market, San Jose",
  description:
    "Vietnoms is one Vietnamese restaurant in SoFA Market, San Jose, not a chain. Bun bowls, banh mi, pickup, delivery and catering. Our story and the facts.",
  openGraph: {
    title: "About Vietnoms | Our Story",
    description:
      "Learn about Vietnoms — our story, our team, and our passion for authentic Vietnamese cuisine in San Jose.",
  },
};

const ENTITY_LINE =
  "Vietnoms is a Vietnamese restaurant in SoFA Market, San Jose, for San Jose diners, takeout customers and event hosts.";

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: RESTAURANT.name,
  url: RESTAURANT.url,
  description: ENTITY_LINE,
  alternateName: ["Vietnoms SJ", "vietnoms.com"],
};

const FACTS = [
  { label: "Signature bun bowl", value: "$19.95" },
  { label: "Nuoc Mam Wings", value: "$16.00" },
  { label: "Vegan Banh Mi", value: "$13.50" },
  { label: "Hours, Monday to Thursday", value: "11:30 AM – 7:00 PM" },
  { label: "Pickup orders", value: "Ready in 15-20 min" },
  { label: "Catering", value: "10-500+ guests" },
];

export default async function AboutPage() {
  const content = await getAllContent().catch(() => ({} as Record<string, string>));
  const about = {
    heroSubtitle: content.about_hero_subtitle || null,
    originTitle: content.about_origin_title || null,
    originText1: content.about_text1 || null,
    originText2: content.about_text2 || null,
  };
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: RESTAURANT.url },
          { name: "About", url: `${RESTAURANT.url}/about` },
        ]}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      {/* Hero */}
      <section className="bg-brand-black text-white py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold">
            Our Story
          </h1>
          <p className="mt-4 text-lg text-gray-300 max-w-2xl">{ENTITY_LINE}</p>
          <p className="mt-4 text-lg text-gray-300 max-w-2xl">
            {about?.heroSubtitle || "From humble beginnings to San Jose's favorite Vietnamese restaurant."}
          </p>
        </div>
      </section>

      {/* Origin Story */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-display text-3xl font-bold text-white">
                {about?.originTitle || "How It Started"}
              </h2>
              <div className="mt-2 h-1 w-16 bg-brand-red rounded-full" />
              <p className="mt-6 text-gray-400 leading-relaxed">
                {about?.originText1 || "Vietnoms was born from a deep love for Vietnamese food and a desire to share authentic flavors with the San Jose community. Our recipes have been passed down through generations, perfected over decades of family cooking."}
              </p>
              <p className="mt-4 text-gray-400 leading-relaxed">
                {about?.originText2 || "What started as a dream became reality when we opened our doors, serving the same dishes that brought our family together around the dinner table — hearty bun bowls, crispy banh mi, and refreshing Vietnamese coffee."}
              </p>
            </div>
            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-gray-800">
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                Team / Kitchen Photo
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vietnoms at a glance */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-white">
            One Restaurant in SoFA Market
          </h2>
          <div className="mt-2 h-1 w-16 bg-brand-red rounded-full" />
          <p className="mt-6 text-gray-400 leading-relaxed max-w-3xl">
            Vietnoms is a single restaurant at {RESTAURANT.address.full}, inside
            SoFA Market. It is not a chain, and it is not connected to other
            restaurants with similar names. We serve bun bowls, banh mi,
            wings and other Vietnamese dishes for pickup, delivery and
            catering.
          </p>
          <dl className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FACTS.map((fact) => (
              <div key={fact.label}>
                <dt className="text-sm text-gray-400">{fact.label}</dt>
                <dd className="mt-1 font-display text-xl font-semibold text-white">
                  {fact.value}
                </dd>
              </div>
            ))}
            <div>
              <dt className="text-sm text-gray-400">Phone</dt>
              <dd className="mt-1 font-display text-xl font-semibold text-white">
                <a href={`tel:${RESTAURANT.phone}`}>{RESTAURANT.phone}</a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 md:py-24 bg-surface-alt/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-white text-center">
            What We Stand For
          </h2>
          <div className="mt-2 mx-auto h-1 w-16 bg-brand-red rounded-full" />

          <div className="mt-12 grid sm:grid-cols-3 gap-8">
            {[
                  { title: "Authenticity", desc: "Traditional recipes made the way they were meant to be. No shortcuts, no compromises." },
                  { title: "Fresh Ingredients", desc: "We source the freshest herbs, produce, and proteins daily to ensure quality in every dish." },
                  { title: "Community", desc: "We're proud to be part of the San Jose community, serving neighbors and friends alike." },
            ].map((value) => (
              <div key={value.title} className="text-center">
                <h3 className="font-display text-xl font-semibold text-white">
                  {value.title}
                </h3>
                <p className="mt-3 text-gray-400">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </>
  );
}
