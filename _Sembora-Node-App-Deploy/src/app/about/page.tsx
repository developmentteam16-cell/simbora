import Image from "next/image";
import { PageHeading } from "@/components/page-heading";
import { ContactCTA } from "@/components/home";
import { photo } from "@/lib/data";
export const metadata = { title: "About Us" };
export default function Page() {
  return (
    <>
      <PageHeading
        label="About Sembora Group"
        title="Direct land connections, with clarity."
        text="Sembora Group connects landowners and business buyers directly, with legal team support through a documented process."
      />
      <section className="section about-home">
        <div className="about-visual">
          <Image
            src={photo("photo-1486406146926-c627a92ad1ab")}
            alt="Commercial buildings in a business district"
            fill
            sizes="50vw"
          />
        </div>
        <div className="about-copy">
          <span className="eyebrow">OUR PURPOSE</span>
          <h2>
            Property decisions.
            <br />
            <em>Human connections.</em>
          </h2>
          <p>
            Sembora Group is a land advisory platform connecting landowners directly with companies seeking sizeable parcels for commercial use, including showrooms, warehouses and business operations. We do not sell plots.
          </p>
          <p>
            Our approach is direct: bring the buyer and seller together without a broker in the middle, and support the transaction with a legal team and documented paperwork.
          </p>
          <p>
            We begin by listening. Your requirements, your priorities, and your
            plans shape the conversation, from the intended land use and acreage to the documents and signatures needed for the transaction.
          </p>
        </div>
      </section>
      <section className="category-section">
        <span className="eyebrow">WHAT GUIDES US</span>
        <h2>
          Direct. Documented. <em>Considered.</em>
        </h2>
        <div className="values-grid">
          {[
            [
              "For buyers",
              "Acreage for business use, matched to your operational requirement.",
            ],
            [
              "For sellers",
              "A direct connection with companies seeking large land parcels.",
            ],
            [
              "For landowners",
              "Clear conversations, paperwork and legal team support.",
            ],
            [
              "For investors",
              "Land for showrooms, warehouses and business expansion.",
            ],
          ].map(([a, b]) => (
            <div key={a}>
              <h3>{a}</h3>
              <p>{b}</p>
            </div>
          ))}
        </div>
      </section>
      <ContactCTA />
    </>
  );
}
