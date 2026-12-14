import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { VisibilityDashboard } from "@/components/admin/visibility-dashboard";

export const metadata: Metadata = {
  title: "AI & Search Visibility | Vietnoms Admin",
};

export const dynamic = "force-dynamic";

export default async function AdminVisibilityPage() {
  const admin = await isAdmin();
  if (!admin) redirect("/admin/login");

  return (
    <section className="py-8 md:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-white">
          AI &amp; Search Visibility
        </h1>
        <p className="mt-2 text-gray-400">
          How often ChatGPT, Claude, Gemini and Perplexity recommend Vietnoms,
          and where vietnoms.com ranks on Google. Scans run every Monday.
        </p>
        <div className="mt-8">
          <VisibilityDashboard />
        </div>
      </div>
    </section>
  );
}
