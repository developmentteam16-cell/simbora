import type { z } from "zod";
import type { enquirySchema } from "./validation";

export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || `${basePath}/api`).replace(/\/$/, "");
export const apiUrl = (path: string) => `${apiBase}${path.startsWith("/") ? path : `/${path}`}`;
export const business = {
  phone: "+919940152805",
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "",
  whatsapp: "919940152805",
};
export function whatsapp(message: string, number = business.whatsapp) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export function enquiryMessage(
  data: z.infer<typeof enquirySchema>,
  property?: { id: string; title: string },
) {
  const labels: Record<string, string> = {
    name: "Name",
    phone: "Mobile",
    email: "Email",
    type: "Property type",
    location: data.kind === "Sell" ? "Locality" : "Preferred location",
    village: "Village / area",
    city: "City",
    district: "District",
    state: "State",
    address: "Property address",
    pin: "PIN code",
    title: "Property title",
    area: "Area",
    price: "Expected price (INR)",
    budget: "Budget",
    amenities: "Amenities",
    maps: "Google Maps",
    reference: "Property reference",
    date: "Preferred visit date",
    requirements:
      data.kind === "Sell" ? "Description" : "Requirements / message",
    preference: "Preferred contact",
  };
  const lines = [
    `Hello Sembora Group,`,
    `I have a ${data.kind === "Site Visit" ? "site visit" : data.kind.toLowerCase()} enquiry.`,
    "",
  ];
  if (property) lines.push(`Property: ${property.title} (${property.id})`, "");
  for (const [key, label] of Object.entries(labels)) {
    const value = data[key as keyof typeof data];
    if (typeof value === "string" && value.trim())
      lines.push(
        `${label}: ${value.trim()}${key === "area" && data.unit ? " " + data.unit : ""}`,
      );
  }
  if (data.kind === "Sell")
    lines.push(
      "",
      "I am authorized to discuss this property. I can attach property photos in this chat.",
    );
  lines.push("", "Please contact me about this enquiry.");
  return lines.join("\n");
}
