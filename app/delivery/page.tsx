import type { Metadata } from "next";
import Link from "next/link";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { FAQSchema, BreadcrumbSchema } from "@/components/schema-markup";
import { RESTAURANT } from "@/lib/constants";

const QUESTION =
  "How do I get Vietnamese food delivered or ready for pickup in downtown San Jose?";

export const metadata: Metadata = {
  title: QUESTION,
  description: `Vietnoms in SoFA Market, ${RESTAURANT.address.full}, takes online orders for pickup or delivery. Pickup is ready in 15-20 min. Bun bowls, banh mi, wings and vegan options.`,
};

const hoursText = RESTAURANT.hours
  .map((h) => `${h.days}: ${h.open} – ${h.close}`)
  .join(". ");

const FAQS: {
  question: string;
  answer: string;
  link: { href: string; label: string; external?: boolean };
}[] = [
  {
    question: "How do I order delivery?",
    answer:
      "Use the Order Delivery link to open our online ordering page and choose delivery.",
    link: {
      href: RESTAURANT.orderDeliveryUrl,
      label: "Order Delivery",
      external: true,
    },
  },
  {
    question: "How does pickup work?",
    answer:
      "Order online for pickup and your food is ready in 15-20 min.",
    link: { href: "/order", label: "Order for Pickup" },
  },
  {
    question: "What are your hours?",
    answer: `${hoursText}.`,
    link: { href: "/contact", label: "Contact and directions" },
  },
  {
    question: "What should I order for delivery or pickup?",
    answer:
      "Bun bowls, banh mi, wings and our vegan options are easy to take with you or have delivered. Menu prices: bun bowl (signature) $19.95, vegan banh mi $13.50, Nuoc Mam Wings $16.00.",
    link: { href: "/menu", label: "See the full menu" },
  },
  {
    question: "Can I order for a group or an office?",
    answer:
      "Yes. We cater for 10-500+ guests at $20 per person, with at least 48 hours' notice.",
    link: { href: "/catering", label: "Plan your catering order" },
  },
];

export default function DeliveryPage() {
  return (
    <>
      <FAQSchema
        questions={FAQS.map((faq) => ({
          question: faq.question,
          answer: faq.answer,
        }))}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: RESTAURANT.url },
          { name: "Delivery", url: `${RESTAURANT.url}/delivery` },
        ]}
      />
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-white">
            {QUESTION}
          </h1>
          <p className="mt-4 text-lg text-gray-300 leading-relaxed">
            Vietnoms, in SoFA Market at {RESTAURANT.address.full}, takes online
            orders for pickup or delivery.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <Button asChild size="lg">
              <a
                href={RESTAURANT.orderDeliveryUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Order Delivery
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/order">Order for Pickup</Link>
            </Button>
          </div>

          <Accordion
            type="multiple"
            defaultValue={FAQS.map((_, index) => `faq-${index}`)}
            className="mt-12"
          >
            {FAQS.map((faq, index) => (
              <AccordionItem key={index} value={`faq-${index}`}>
                <AccordionTrigger className="text-left font-display text-lg text-white hover:text-brand-yellow">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-gray-400 leading-relaxed">
                  {faq.answer}{" "}
                  {faq.link.external ? (
                    <a
                      href={faq.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-yellow hover:underline"
                    >
                      {faq.link.label}
                    </a>
                  ) : (
                    <Link
                      href={faq.link.href}
                      className="text-brand-yellow hover:underline"
                    >
                      {faq.link.label}
                    </Link>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  );
}
