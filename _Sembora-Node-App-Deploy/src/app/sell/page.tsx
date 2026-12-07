import { PageHeading } from "@/components/page-heading";
import { EnquiryForm } from "@/components/enquiry-form";
import { ContactCTA } from "@/components/home";
export const metadata = { title: "Offer Land" };
export default function Page() {
  return <><PageHeading label="For landowners" title="Have acreage to offer?" text="Connect directly with companies seeking large land parcels for commercial use. Our legal team supports the documented process."/><section className="section form-layout"><aside><span className="eyebrow">OFFER LAND DIRECTLY</span><h2>Your land.<br/><em>The right business buyer.</em></h2><p>Share the parcel details and intended terms. We will review the information and help connect you with a relevant business requirement.</p><ol className="selling-steps"><li>Tell us about the land and acreage</li><li>Discuss the buyer requirement directly</li><li>Review documents with legal team support</li><li>Record agreed terms with signatures</li></ol><div className="aside-note">No broker in the middle.<br/><strong>A documented process.</strong></div></aside><EnquiryForm mode="Sell"/></section><ContactCTA/></>;
}
