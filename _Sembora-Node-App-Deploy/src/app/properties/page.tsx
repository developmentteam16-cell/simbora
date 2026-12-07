import { Listings } from "@/components/properties";
import { PageHeading } from "@/components/page-heading";
export const metadata = { title: "Tamil Nadu Commercial Land Opportunities" };
export default function Page() {
  return <><PageHeading label="Tamil Nadu land listings" title="Acreage for business." text="Explore sample commercial land opportunities across Tamil Nadu, listed in acres for direct buyer–landowner conversations."/><Listings/></>;
}
