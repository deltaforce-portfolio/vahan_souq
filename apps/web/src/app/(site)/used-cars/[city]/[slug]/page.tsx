import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPublicCar, listPublicCarParams } from "@/lib/api/server-api";
import { carHref, formatKm, formatPriceShort, ownerLabel, titleCase } from "@/lib/utils/format";
import { absoluteAsset, absoluteUrl, jsonLd, openGraph } from "@/lib/config/site";
import { CarSkeleton } from "@/components/common/feedback/page-loader";
import { CarView } from "@/components/car/car-view";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";
import { comingSoonMetadata, untilLaunch } from "@/components/coming-soon/coming-soon";

type Props = { params: Promise<{ city: string; slug: string }> };

/** Every public demo car gets its own page at build time (needed for the static GitHub Pages export). */
export async function generateStaticParams() {
  return listPublicCarParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!ALL_SERVICES_LIVE) return comingSoonMetadata("buy");
  const { slug } = await params;
  const car = await getPublicCar(slug);
  if (!car) return { title: "Car not found", robots: { index: false } };
  const city = car.city?.name ?? "India";
  const price = car.expectedPrice ? ` – ${formatPriceShort(car.expectedPrice)}` : "";
  // e.g. "Used 2021 Maruti Suzuki Swift VXi in Coimbatore – ₹5.85 Lakh | Vahan Souq"
  const title = `Used ${car.title} in ${city}${price}`;
  const facts = [formatKm(car.kmDriven), titleCase(car.fuelType), titleCase(car.transmission), car.ownerCount ? ownerLabel(car.ownerCount) : null].filter(Boolean).join(", ");
  const description = `${car.title} for sale in ${city}: ${facts}.${car.isCertified ? " Engineer-inspected with full report." : ""} Check EMI and contact the dealer.`;
  const url = carHref(car);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: openGraph(url, { title, description, ...(car.coverUrl && { images: [{ url: absoluteAsset(car.coverUrl), alt: `${car.title} for sale in ${city}` }] }) }),
  };
}

export default untilLaunch("buy", CarPage);

function CarPage({ params }: Props) {
  return (
    <Suspense fallback={<CarPageSkeleton />}>
      <CarPageContent params={params} />
    </Suspense>
  );
}

async function CarPageContent({ params }: Props) {
  const { slug } = await params;
  const car = await getPublicCar(slug);
  if (!car) notFound();

  const url = absoluteUrl(carHref(car));
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Car",
        "@id": `${url}#car`,
        name: car.title,
        url,
        image: car.gallery.filter((m) => m.type === "photo").map((m) => absoluteAsset(m.url)),
        description: car.description ?? undefined,
        brand: { "@type": "Brand", name: car.brand.name },
        model: car.model.name,
        vehicleConfiguration: car.variant?.name,
        vehicleModelDate: String(car.year),
        bodyType: car.bodyType?.name,
        color: car.colour ?? undefined,
        fuelType: titleCase(car.fuelType),
        vehicleTransmission: titleCase(car.transmission),
        numberOfPreviousOwners: car.ownerCount ?? undefined,
        itemCondition: "https://schema.org/UsedCondition",
        mileageFromOdometer: car.kmDriven ? { "@type": "QuantitativeValue", value: car.kmDriven, unitCode: "KMT" } : undefined,
        offers: car.expectedPrice
          ? {
              "@type": "Offer",
              url,
              priceCurrency: "INR",
              price: car.expectedPrice,
              itemCondition: "https://schema.org/UsedCondition",
              availability: car.status === "BOOKED" ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
              seller: { "@type": "AutoDealer", name: car.dealer.businessName, address: { "@type": "PostalAddress", streetAddress: car.dealer.address ?? undefined, addressLocality: car.dealer.city?.name, addressCountry: "IN" } },
            }
          : undefined,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Used cars", item: absoluteUrl("/used-cars") },
          ...(car.city ? [{ "@type": "ListItem", position: 3, name: `Used cars in ${car.city.name}`, item: absoluteUrl(`/used-cars/${car.city.slug}`) }] : []),
          { "@type": "ListItem", position: car.city ? 4 : 3, name: car.title },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <CarView car={car} />
    </>
  );
}

function CarPageSkeleton() {
  return <CarSkeleton />;
}
