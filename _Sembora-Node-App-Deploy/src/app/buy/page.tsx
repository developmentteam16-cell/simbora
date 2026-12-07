import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { EnquiryForm } from "@/components/enquiry-form";
export const metadata = { title: "Buy a Property" };
export default function Page() {
  return (
    <>
      <PageHeading label="For business buyers" title="Find acreage for your next move." text="Tell us what your company needs. Sembora Group connects business buyers directly with landowners offering sizeable commercial land parcels." />
      <section className="section form-layout">
        <aside>
          <span className="eyebrow">LAND FOR BUSINESS USE</span>
          <h2>
            Your requirement.<br/><em>A direct conversation.</em>
          </h2>
          <p>
            Share your intended use, target location, acreage and timeline.
          </p>
          <p>
            We will help connect you with relevant landowners. Our legal team supports the paperwork and signing process.
          </p>
          <div className="aside-note">
            Showrooms. Warehouses.<br/><strong>Commercial land.</strong>
          </div>
        </aside>
        <EnquiryForm mode="Buy" />
      </section>
    </>
  );
}
