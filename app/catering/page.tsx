import type { Metadata } from "next";
import Link from "next/link";
import { ServiceSchema, BreadcrumbSchema, FAQSchema } from "@/components/schema-markup";
import { RESTAURANT } from "@/lib/constants";
import { CateringWizard } from "@/components/catering/catering-wizard";
import { HeroSlideshow } from "@/components/home/hero-slideshow";
import { Button } from "@/components/ui/button";
import { PartnersSection } from "@/components/catering/partners-section";
import { getAllContent } from "@/lib/db/site-content";
import { unstable_cache } from "next/cache";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const metadata: Metadata = {
  alternates: { canonical: "/catering" },
  title: "Vietnamese Catering San Jose for 10-500+ Guests | Bun Bowl Bars & Party Platters",
  description:
    "Vietnamese catering in downtown San Jose for 10-500+ guests. Bun bowl bars, party platters, and pre-made bowls at $20 per person, 48 hours' notice. Corporate events, weddings, and parties.",
  openGraph: {
    title: "Vietnamese Catering | Vietnoms",
    description:
      "Book Vietnamese catering for your next event. Bun bowl bars, party platters, and more. $20/person.",
  },
};

const FAQ = [
  {
    question: "Who does Vietnoms cater for?",
    answer:
      "We cater corporate events, weddings, and parties in downtown San Jose, for groups of 10 to 500+ guests, at $20 per person.",
  },
  {
    question: "What is included with each serving?",
    answer:
      "Every serving includes your choice of base (rice, vermicelli noodles, or salad), a protein, fresh toppings (lettuce, pickled daikon & carrots, cucumbers, mint, cilantro, bean sprouts, peanuts), a side (egg rolls or shredded pork depending on base), and sauce. You choose your bases, sides, and sauces during the order process.",
  },
  {
    question: "Do you offer vegan options?",
    answer:
      "Yes! Our stir-fried tofu comes with a vegan egg roll and vegan soy sauce. All our vermicelli noodles, rice, and fresh toppings are naturally vegan.",
  },
  {
    question: "What is the minimum order?",
    answer:
      "We require a minimum of 10 guests for catering. For buffet style, each protein requires a minimum of 10 orders.",
  },
  {
    question: "How far in advance should I order?",
    answer:
      "We require at least 48 hours advance notice. For large events (100+ guests), ordering one week ahead is recommended.",
  },
  {
    question: "Do you deliver?",
    answer:
      "Yes! Pickup is free from our location at 387 S 1st St, San Jose. Delivery is available within 20 miles for a flat fee ($10-$20 depending on distance). For locations beyond 20 miles, contact us for a custom quote.",
  },
  {
    question: "What is the difference between Buffet Style and Pre-made Bowls?",
    answer:
      "Buffet Style serves party trays of your chosen bases, proteins, sides, and sauces for guests to serve themselves — best for 40+ guests. Pre-made Bowls are individually assembled with a base, protein, and the matching side and sauce — ideal for under 40 guests.",
  },
  {
    question: "Who do I contact with questions about my event?",
    answer: `Email ${RESTAURANT.email} or call ${RESTAURANT.phone} and we will help you plan your catering order.`,
  },
];

const getCachedContent = unstable_cache(getAllContent, ["site-content"], {
  tags: ["site-content"],
  revalidate: 300,
});

export default async function CateringPage() {
  const content = await getCachedContent().catch(() => ({} as Record<string, string>));
  const buffetImage = content.catering_buffet_image || "";
  const premadeImage = content.catering_premade_image || "";
  return (
    <>
      <ServiceSchema />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: RESTAURANT.url },
          { name: "Catering", url: `${RESTAURANT.url}/catering` },
        ]}
      />
      <FAQSchema
        questions={FAQ.map((f) => ({
          question: f.question,
          answer: f.answer,
        }))}
      />

      {/* Hero */}
      <section className="relative bg-brand-black text-white overflow-hidden">
        <HeroSlideshow apiUrl="/api/catering-hero" fallbackImage="" />

        {/* Dark overlay */}
        <div className="absolute inset-0 z-[2] bg-black/35" />
        {/* Radial glow */}
        <div className="absolute inset-0 z-[2] bg-[radial-gradient(ellipse_at_30%_50%,_rgba(255,51,51,0.12)_0%,_rgba(253,208,92,0.08)_30%,_transparent_70%)]" />

        <div className="relative z-[3] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 md:py-32 lg:py-40">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
              Catering
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-gray-200 max-w-xl">
              Vietnoms caters Vietnamese food in downtown San Jose for 10-500+
              guests: corporate events, weddings, and parties, at $20 per
              person with at least 48 hours&apos; notice.
            </p>
            <p className="mt-6 text-lg sm:text-xl text-gray-200 max-w-lg">
              Bring the bold flavors of Vietnam to your next event. Bun bowl
              bars, party platters, and individually prepared bowls — all at $20
              per person.
            </p>
            <p className="mt-4 text-sm text-gray-300">Updated December 2026</p>
            <div className="mt-8">
              <Button asChild size="xl">
                <Link href="/catering#order">Start Your Order</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* At a glance */}
      <section className="py-16 md:py-24 bg-surface-alt/50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-white text-center">
            Catering at a Glance
          </h2>
          <div className="mt-2 mx-auto h-1 w-16 bg-brand-red rounded-full" />
          <dl className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-brand-yellow">Who we cater for</dt>
              <dd className="mt-1 text-gray-400 text-sm">
                Corporate events, weddings, and parties in downtown San Jose,
                from 10 to 500+ guests.
              </dd>
            </div>
            <div>
              <dt className="text-sm text-brand-yellow">How it works</dt>
              <dd className="mt-1 text-gray-400 text-sm">
                Buffet Style (self-serve trays, best for 40+ guests) or
                Pre-made Bowls (individually assembled, best for under 40
                guests). Build your order online below.
              </dd>
            </div>
            <div>
              <dt className="text-sm text-brand-yellow">Price</dt>
              <dd className="mt-1 text-gray-400 text-sm">$20 per person.</dd>
            </div>
            <div>
              <dt className="text-sm text-brand-yellow">How far ahead</dt>
              <dd className="mt-1 text-gray-400 text-sm">
                At least 48 hours in advance.
              </dd>
            </div>
            <div>
              <dt className="text-sm text-brand-yellow">Minimums</dt>
              <dd className="mt-1 text-gray-400 text-sm">
                10 guests. For buffet style, each protein requires a minimum
                of 10 orders.
              </dd>
            </div>
            <div>
              <dt className="text-sm text-brand-yellow">Vegan options</dt>
              <dd className="mt-1 text-gray-400 text-sm">
                Stir-fried tofu with a vegan egg roll and vegan soy sauce.
                Vermicelli noodles, rice, and fresh toppings are naturally
                vegan.
              </dd>
            </div>
            <div>
              <dt className="text-sm text-brand-yellow">Pickup</dt>
              <dd className="mt-1 text-gray-400 text-sm">
                387 S 1st St, San Jose, CA 95113. Delivery details are in the
                questions below.
              </dd>
            </div>
            <div>
              <dt className="text-sm text-brand-yellow">Questions</dt>
              <dd className="mt-1 text-gray-400 text-sm">
                <a
                  href={`mailto:${RESTAURANT.email}`}
                  className="underline underline-offset-4 hover:text-white transition-colors"
                >
                  {RESTAURANT.email}
                </a>{" "}
                or {RESTAURANT.phone}.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Two Styles Explainer */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-white text-center">
            Two Ways to Cater
          </h2>
          <div className="mt-2 mx-auto h-1 w-16 bg-brand-red rounded-full" />
          <p className="mt-4 text-center text-gray-400 max-w-xl mx-auto">
            Choose the style that fits your event. Both include your choice of
            base, protein, sides, sauces, and all our fresh toppings.
          </p>

          <div className="mt-12 grid md:grid-cols-2 gap-8">
            <div className="bg-surface-alt/50 rounded-xl overflow-hidden">
              {buffetImage ? (
                <div className="relative aspect-[16/9] bg-gray-800">
                  <img src={buffetImage} alt="Buffet style catering" className="h-full w-full object-cover" />
                </div>
              ) : (
                <div className="relative aspect-[16/9] bg-gray-800 flex items-center justify-center text-gray-500 text-sm">
                  Buffet Style Photo
                </div>
              )}
              <div className="p-6">
                <h3 className="font-display text-xl font-bold text-white">
                  Buffet Style
                </h3>
                <p className="text-sm text-brand-yellow mt-1">
                  Best for 40+ guests
                </p>
                <p className="mt-3 text-gray-400 text-sm">
                  Party trays of your chosen bases (rice, vermicelli noodles, or
                  salad), proteins, sides, sauces, and all the toppings. Guests
                  serve themselves.
                </p>
                <ul className="mt-3 space-y-1 text-sm text-gray-400">
                  <li className="flex gap-2">
                    <span className="text-brand-red">&#10003;</span>
                    Self-serve trays
                  </li>
                  <li className="flex gap-2">
                    <span className="text-brand-red">&#10003;</span>
                    Choose your bases, sides &amp; sauces
                  </li>
                  <li className="flex gap-2">
                    <span className="text-brand-red">&#10003;</span>
                    Min 10 orders per protein
                  </li>
                </ul>
              </div>
            </div>
            <div className="bg-surface-alt/50 rounded-xl overflow-hidden">
              {premadeImage ? (
                <div className="relative aspect-[16/9] bg-gray-800">
                  <img src={premadeImage} alt="Pre-made bowls catering" className="h-full w-full object-cover" />
                </div>
              ) : (
                <div className="relative aspect-[16/9] bg-gray-800 flex items-center justify-center text-gray-500 text-sm">
                  Pre-made Bowls Photo
                </div>
              )}
              <div className="p-6">
                <h3 className="font-display text-xl font-bold text-white">
                  Pre-made Bowls
                </h3>
                <p className="text-sm text-brand-yellow mt-1">
                  Best for under 40 guests
                </p>
                <p className="mt-3 text-gray-400 text-sm">
                  Individually assembled bowls with your chosen base and protein.
                  Side and sauce are matched to each bowl type. Each bowl is
                  labeled.
                </p>
                <ul className="mt-3 space-y-1 text-sm text-gray-400">
                  <li className="flex gap-2">
                    <span className="text-brand-red">&#10003;</span>
                    Individual portions
                  </li>
                  <li className="flex gap-2">
                    <span className="text-brand-red">&#10003;</span>
                    Choose base + protein per bowl
                  </li>
                  <li className="flex gap-2">
                    <span className="text-brand-red">&#10003;</span>
                    Easy distribution
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wizard */}
      <section className="py-16 md:py-24 bg-surface-alt/50" id="order">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-white text-center">
            Build Your Catering Order
          </h2>
          <p className="mt-2 text-center text-gray-400">
            Pay online or submit an inquiry — we&apos;ll handle the rest.
          </p>
          <p className="mt-3 text-center">
            <a
              href="/catering/Vietnoms-Catering.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-brand-yellow underline underline-offset-4 hover:text-yellow-300 transition-colors"
            >
              Download our catering sheet (PDF)
            </a>
          </p>
          <div className="mt-8">
            <CateringWizard />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-white text-center">
            Frequently Asked Questions
          </h2>
          <div className="mt-2 mx-auto h-1 w-16 bg-brand-red rounded-full" />

          <Accordion type="single" collapsible className="mt-8">
            {FAQ.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-left text-white">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent
                  forceMount
                  className="text-gray-400 [[data-state=closed]>&]:hidden"
                >
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Partners */}
      <PartnersSection />
    </>
  );
}
