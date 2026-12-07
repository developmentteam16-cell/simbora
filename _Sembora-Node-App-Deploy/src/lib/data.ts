export const categories = [
  "Large commercial land parcel",
  "Land for warehouse / logistics",
  "Land for showroom / retail",
  "Land for company / industrial use",
  "Other business land requirement",
];
export type Property = {
  id: string;
  title: string;
  locality: string;
  city: string;
  state: string;
  district?: string;
  created_at?: string;
  type: string;
  price: number;
  area: number;
  unit: string;
  beds: number;
  image: string;
  featured: boolean;
  status: string;
  description: string;
  amenities: string[];
  demo?: boolean;
  builder?: { name: string; company: string; tagline?: string; description?: string; website?: string; logo?: string };
};
export function isBusinessLand(p: Property) {
  return /^acres?$/i.test(p.unit.trim()) && /commercial|warehouse|showroom|industrial|business/i.test(p.type);
}
export const photo = (id: string, w = 1000) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;
export const heroImage = photo("photo-1600585154340-be6161a56a0c", 2400);
export const properties: Property[] = [
  {
    id: "SEMBORA-DEMO-TN-01", title: "Logistics & warehouse land near Sriperumbudur", locality: "Sriperumbudur",
    city: "Kanchipuram", district: "Kanchipuram", state: "Tamil Nadu", type: "Land for warehouse / logistics",
    price: 28000000, area: 8, unit: "acres", beds: 0, image: photo("photo-1504307651254-35680f356dfd"), featured: true,
    status: "Preview", demo: true, created_at: "2026-12-01", description: "Illustrative 8-acre commercial land opportunity in the Sriperumbudur industrial corridor, presented as a sample for companies exploring warehouse, logistics or operations use. The location, price and parcel details are fictional and must not be treated as a verified offer.",
    amenities: ["Illustrative industrial corridor location", "Large contiguous acreage", "Road access to be confirmed", "Legal due diligence required"],
  },
  {
    id: "SEMBORA-DEMO-TN-02", title: "Commercial frontage for a flagship showroom", locality: "Oragadam", city: "Kanchipuram", district: "Kanchipuram", state: "Tamil Nadu",
    type: "Land for showroom / retail", price: 19500000, area: 5.5, unit: "acres", beds: 0, image: photo("photo-1486406146926-c627a92ad1ab"), featured: true,
    status: "Preview", demo: true, created_at: "2026-11-25", description: "A fictional sample parcel showing how a large commercial site for a showroom or business campus could be presented. All availability, frontage, access, pricing and land records are illustrative only and require independent verification.",
    amenities: ["Illustrative business-use location", "5.5-acre sample parcel", "Highway connectivity to be verified", "Document review support"],
  },
  {
    id: "SEMBORA-DEMO-TN-03", title: "Expansion land for industrial operations", locality: "Sulur", city: "Coimbatore", district: "Coimbatore", state: "Tamil Nadu",
    type: "Land for company / industrial use", price: 12500000, area: 3.25, unit: "acres", beds: 0, image: photo("photo-1519003722824-194d4455a60c"), featured: true,
    status: "Preview", demo: true, created_at: "2026-11-18", description: "Illustrative 3.25-acre sample in the Coimbatore region for a company considering a new operating site or future expansion. This is sample website content, not a confirmed parcel being offered for sale.",
    amenities: ["Coimbatore region sample", "3.25-acre illustrative area", "Utilities to be checked", "Direct landowner introduction concept"],
  },
];
export function money(n: number) {
  const rupee = String.fromCharCode(8377);
  return n >= 10000000
    ? `${rupee}${(n / 10000000).toFixed(2).replace(/0$/, "")} Cr`
    : n >= 100000
      ? `${rupee}${(n / 100000).toFixed(0)} Lac`
      : `${rupee}${n.toLocaleString("en-IN")}`;
}
function legacyMoney(n: number) {
  return n >= 10000000
    ? `₹${(n / 10000000).toFixed(2).replace(/0$/, "")} Cr`
    : n >= 100000
      ? `₹${(n / 100000).toFixed(0)} Lac`
      : `₹${n.toLocaleString("en-IN")}`;
}
void legacyMoney;
