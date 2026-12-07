import { PageHeading } from "@/components/page-heading";
import { EnquiryForm } from "@/components/enquiry-form";
import { business, whatsapp } from "@/lib/business";
import { Phone, Mail, MapPin } from "lucide-react";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
export const metadata = { title: "Contact Us" };
export default function Page() {
  return (
    <>
      <PageHeading
        label="Contact Sembora Group"
        title="Start with a direct conversation."
        text="Tell us about your land parcel or business acreage requirement. We will help you understand the next step."
      />
      <section className="section form-layout">
        <aside>
          <span className="eyebrow">LET’S CONNECT</span>
          <h2>
            Your land plans.<br/>Our attention.
          </h2>
          <p>
            Share the location, acreage and intended business use. Our team will get back to you.
          </p>
          <div className="contact-methods">
            {business.phone ? (
              <a href={`tel:${business.phone}`}>
                <Phone />
                Call us<span>{business.phone}</span>
              </a>
            ) : (
              <div>
                <Phone />
                Phone<span>Official number to be added</span>
              </div>
            )}
            {business.email ? (
              <a href={`mailto:${business.email}`}>
                <Mail />
                Email us<span>{business.email}</span>
              </a>
            ) : (
              <div>
                <Mail />
                Email<span>Official email to be added</span>
              </div>
            )}
            {business.whatsapp ? (
              <a
                href={whatsapp(
                  "Hello Sembora Group, I would like to know more about land advisory.",
                )}
              >
                <WhatsAppIcon />
                WhatsApp<span>Start a conversation ↗</span>
              </a>
            ) : (
              <div>
                <WhatsAppIcon />
                WhatsApp<span>Business number not yet configured</span>
              </div>
            )}
            <div>
              <MapPin />
              Where we work<span>Property opportunities across India</span>
            </div>
          </div>
        </aside>
        <EnquiryForm />
      </section>
    </>
  );
}
