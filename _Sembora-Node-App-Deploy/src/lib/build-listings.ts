import type { Property } from "./data";
export async function buildListings(): Promise<Property[]> {
  // The static build cannot read live Hostinger inventory; property data stays in MySQL.
  return [];
}
