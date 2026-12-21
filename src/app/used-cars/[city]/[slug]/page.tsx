import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPublicCar, listPublicCarParams } from "@/lib/server-api";
import { formatKm, formatPriceShort, titleCase } from "@/lib/format";
import { CarSkeleton } from "@/components/page-loader";
import { CarView } from "@/components/car/car-view";

type Props = { params: Promise<{ city: string; slug: string }> };

/** Every public demo car gets its own page at build time (needed for the static GitHub Pages export). */
export async function generateStaticParams() {
  return listPublicCarParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const car = await getPublicCar(slug);
  if (!car) return { title: "Car not found" };
  return {
    title: `${car.title} for sale in ${car.city?.name ?? "India"}`,
    description: `${car.title}, ${formatKm(car.kmDriven)}, ${titleCase(car.fuelType)}, ${formatPriceShort(car.expectedPrice)}.${car.isCertified ? " Certified with inspection report." : ""}`,
  };
}

export default function CarPage({ params }: Props) {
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: car.title,
    brand: car.brand.name,
    model: car.model.name,
    vehicleModelDate: String(car.year),
    mileageFromOdometer: car.kmDriven ? { "@type": "QuantitativeValue", value: car.kmDriven, unitCode: "KMT" } : undefined,
    fuelType: car.fuelType,
    offers: car.expectedPrice ? { "@type": "Offer", priceCurrency: "INR", price: car.expectedPrice, availability: "https://schema.org/InStock" } : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <CarView car={car} />
    </>
  );
}

function CarPageSkeleton() {
  return <CarSkeleton />;
}
