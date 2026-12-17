import type { Metadata } from "next";
import { Suspense } from "react";

import {
  DefaultPricingPage,
  UrlPricingPage,
} from "@/components/pricing/pricing-explorer";
import { hasSession } from "@/components/pricing/session";
import { plans } from "@/config/pricing";
import { site } from "@/lib/site";

const description =
  "Plan, publish and reply across Instagram, Facebook, Threads, YouTube, LinkedIn and X. Pick the plan that fits your team, start with a free trial and cancel anytime.";

export function generateMetadata(): Metadata {
  const url = new URL("/pricing", site.url).href;
  return {
    title: { absolute: "Pricing – Murmur" },
    description,
    alternates: { canonical: url },
    // Naming any Open Graph field here drops the site-wide image, so it is
    // listed again: src/app/opengraph-image.png.
    openGraph: {
      title: "Pricing – Murmur",
      description,
      url,
      images: [
        {
          url: "/opengraph-image.png",
          width: 1200,
          height: 630,
          type: "image/png",
          alt: "The Murmur logo: a vortex of orange birds beside the word murmur",
        },
      ],
    },
  };
}

const productData = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Murmur",
  description,
  brand: { "@type": "Brand", name: "Murmur" },
  offers: plans.map((plan) => ({
    "@type": "Offer",
    name: plan.name,
    price: plan.monthly.INR,
    priceCurrency: "INR",
    url: new URL(`/pricing?billing=monthly&currency=INR`, site.url).href,
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: plan.monthly.INR,
      priceCurrency: "INR",
      unitCode: "MON",
      valueAddedTaxIncluded: false,
    },
  })),
};

async function SessionPricing() {
  return <UrlPricingPage signedIn={await hasSession()} />;
}

export default function PricingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productData).replace(/</g, "\\u003c"),
        }}
      />
      {/* The defaults are in the first HTML; the session and URL follow. */}
      <Suspense fallback={<DefaultPricingPage />}>
        <SessionPricing />
      </Suspense>
    </>
  );
}
