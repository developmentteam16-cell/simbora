import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { SavedPropertiesProvider } from "@/components/saved-properties";
import { basePath } from "@/lib/business";
import "./globals.css";
export const metadata: Metadata = {
  icons: { icon: `${basePath}/favicon.svg` },
  ...(process.env.NEXT_PUBLIC_SITE_URL
    ? { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL) }
    : {}),
  title: {
    default: "Sembora Group | Land Advisory",
    template: "%s | Sembora Group",
  },
  description:
    "Connect directly with landowners for large land parcels suited to showrooms, warehouses and business use. Legal team support and a documented process.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <SavedPropertiesProvider>
          <Shell>{children}</Shell>
        </SavedPropertiesProvider>
      </body>
    </html>
  );
}
