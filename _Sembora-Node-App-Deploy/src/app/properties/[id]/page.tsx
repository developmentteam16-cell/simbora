import { PropertyDetail } from "@/components/property-detail";
import { buildListings } from "@/lib/build-listings";
import { money } from "@/lib/data";
import type { Metadata } from "next";
export const dynamicParams = false;
export async function generateStaticParams() {
  const currentBuildListings = await buildListings();
  return currentBuildListings.length
    ? currentBuildListings.map((p) => ({ id: p.id }))
    : [{ id: "__property-details-require-api-routing__" }];
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const p = (await buildListings()).find((p) => p.id === id);
  return p
    ? {
        title: p.title,
        description: `${p.demo ? "Illustrative demo listing. " : ""}${p.type} in ${p.locality}, ${p.city}. ${p.area} ${p.unit}. ${money(p.price)}.`,
        openGraph: { title: p.title, images: [p.image] },
        robots: p.demo ? { index: false, follow: true } : undefined,
      }
    : { title: "Property not found" };
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PropertyDetail initialId={id} />;
}
