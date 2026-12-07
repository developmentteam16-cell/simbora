"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Check,
  ImagePlus,
} from "lucide-react";
import { categories } from "@/lib/data";
import { enquiryMessage, whatsapp } from "@/lib/business";
import { enquirySchema } from "@/lib/validation";
import { apiUrl } from "@/lib/business";
import { useBusinessSettings } from "@/lib/use-business-settings";
import { Button } from "./ui/button";
import { WhatsAppIcon } from "./whatsapp-icon";
type Kind = "Buy" | "Sell" | "General" | "Site Visit";
type FieldOptions = {
  type?: string;
  required?: boolean;
  placeholder?: string;
  min?: string;
  pattern?: string;
  maxLength?: number;
};
export function EnquiryForm({
  mode = "General",
  compact = false,
  property,
}: {
  mode?: Kind;
  compact?: boolean;
  property?: { id: string; title: string };
}) {
  const [kind, setKind] = useState<Kind>(mode);
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [handoff, setHandoff] = useState("");
  const [review, setReview] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const settings = useBusinessSettings();
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    setReady(true);
    if (
      new URLSearchParams(window.location.search).get("kind") === "Site Visit"
    )
      setKind("Site Visit");
  }, []);
  useEffect(() => {
    const field = form.current?.elements.namedItem(
      "reference",
    ) as HTMLInputElement | null;
    if (field)
      field.value =
        property?.id ||
        new URLSearchParams(window.location.search).get("id") ||
        "";
  }, [kind, property?.id, handoff]);
  function next() {
    if (!form.current) return;
    const active = Array.from(
      form.current.querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >(
        `[data-step="${step}"] input,[data-step="${step}"] select,[data-step="${step}"] textarea`,
      ),
    );
    if (active.every((el) => el.reportValidity())) {
      setReview(
        Object.fromEntries(new FormData(form.current).entries()) as Record<
          string,
          string
        >,
      );
      setStep(step + 1);
      setMessage("");
    }
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    const fd = new FormData(e.currentTarget);
    fd.set("kind", kind);
    const result = enquirySchema.safeParse(Object.fromEntries(fd.entries()));
    if (!result.success) {
      setMessage(
        result.error.issues
          .map((i) => `${i.path.join("")}: ${i.message}`)
          .join(". "),
      );
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch(apiUrl("/enquiries"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...result.data,
          customer_name: result.data.name,
          enquiry_type: result.data.kind,
          property_reference: property?.id || result.data.reference || "",
          preferred_location: result.data.location,
          message: JSON.stringify(result.data),
        }),
      });
      let payload: { error?: string };
      try { payload = await response.json(); }
      catch { throw new Error("The enquiry service is not available yet."); }
      if (!response.ok) throw new Error(payload.error || "Could not save your enquiry. Please try again.");
      const url = whatsapp(enquiryMessage(result.data, property), settings.whatsapp);
      setHandoff(url);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Could not save your enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }
  if (handoff)
    return (
      <div className="success-panel whatsapp-handoff" role="status">
        <span className="handoff-icon">
          <WhatsAppIcon size={40} />
        </span>
        <span className="eyebrow">ONE MORE STEP</span>
        <h2>Finish your enquiry in WhatsApp.</h2>
        <p>
          Your enquiry has been saved. Review the message and tap{" "}
          <strong>Send</strong> in WhatsApp to contact Sembora Group.
        </p>
        <a
          className="button button-whatsapp"
          href={handoff}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppIcon size={21} />
          Open WhatsApp
        </a>
        {kind === "Sell" && (
          <p className="photo-handoff-note">
            <ImagePlus size={18} />
            Attach property photos directly in your WhatsApp chat.
          </p>
        )}
        <p className="muted">
          Sembora Group has received your enquiry. WhatsApp will open as an
          optional way to continue the conversation.
        </p>
        <button
          className="text-button"
          onClick={() => {
            setHandoff("");
            setStep(1);
            setMessage("");
          }}
        >
          Start a new enquiry
          <ArrowRight size={15} />
        </button>
      </div>
    );
  const field = (name: string, label: string, options: FieldOptions = {}) => (
    <label>
      {label}
      {options.required && " *"}
      <input
        name={name}
        {...options}
        step={options.type === "number" ? "any" : undefined}
      />
    </label>
  );
  return (
    <div id="enquiry" className={`form-panel ${compact ? "compact" : ""}`}>
      <div className="form-title">
        <span className="eyebrow">
          {kind === "Sell"
            ? "YOUR PROPERTY, NEW POSSIBILITIES"
            : "LET’S START WITH YOU"}
        </span>
        <h2>
          {kind === "Sell"
            ? "Tell us about your property."
            : "What do you have in mind?"}
        </h2>
        <p>
          {kind === "Sell"
            ? "Share a few details, then connect with us on WhatsApp."
            : "Tell us your plans. Let’s continue the conversation on WhatsApp."}
        </p>
      </div>
      <div className="whatsapp-form-note">
        <WhatsAppIcon size={22} />
        <span>
          Database enquiry<span>Saved securely; WhatsApp is optional.</span>
        </span>
      </div>
      <form
        ref={form}
        onSubmit={submit}
        autoComplete="off"
        noValidate={kind === "Sell"}
      >
        {mode === "General" && (
          <label>
            How can we help?
            <select
              value={kind}
              onChange={(e) => {
                setKind(e.target.value as Kind);
                setStep(1);
              }}
            >
              <option>General</option>
              <option>Buy</option>
              <option>Sell</option>
              <option>Site Visit</option>
            </select>
          </label>
        )}
        {property && (
          <div className="enquiry-property">
            <span>ENQUIRING ABOUT</span>
            <strong>{property.title}</strong>
            <small>{property.id}</small>
          </div>
        )}
        {kind === "Sell" && (
          <div className="form-steps">
            {["Your details", "Property details", "Review & WhatsApp"].map(
              (s, i) => (
                <span
                  className={
                    step === i + 1 ? "current" : step > i + 1 ? "done" : ""
                  }
                  key={s}
                >
                  <i>{step > i + 1 ? <Check size={13} /> : i + 1}</i>
                  {s}
                </span>
              ),
            )}
          </div>
        )}
        <div data-step="1" hidden={kind === "Sell" && step !== 1}>
          <div className="field-pair">
            {field(
              "name",
              kind === "Sell" ? "Owner’s full name" : "Full name",
              { required: true, maxLength: 120, placeholder: "Your full name" },
            )}
            {field("phone", "Mobile number", {
              required: true,
              type: "tel",
              pattern: "(?:\\+91[ -]?)?[6-9][0-9]{9}",
              placeholder: "10-digit Indian mobile number",
            })}
          </div>
          <div className="field-pair">
            {field("email", "Email address", {
              type: "email",
              placeholder: "you@example.com",
            })}
            <label>
              Preferred contact
              <select name="preference" defaultValue="WhatsApp">
                <option>WhatsApp</option>
                <option>Phone</option>
                <option>Email</option>
              </select>
            </label>
          </div>
        </div>
        <div data-step="2" hidden={kind === "Sell" && step !== 2}>
          {kind === "Sell" &&
            field("title", "Property title", {
              required: true,
              placeholder: "e.g. 5-acre parcel for warehouse use",
            })}
          <div className="field-pair">
            <label>
              Property type{kind === "Sell" && " *"}
              <select name="type" required={kind === "Sell"}>
                <option value="">Select property type</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            {field(
              "location",
              kind === "Sell" ? "Property locality" : "Preferred location",
              {
                required: true,
                placeholder: "City, locality, district or state",
              },
            )}
          </div>
          {kind === "Sell" && (
            <>
              <div className="field-pair">
                {field("village", "Village / area")}
                {field("city", "City", { required: true })}
              </div>
              <div className="field-pair">
                {field("district", "District", { required: true })}
                {field("state", "State", { required: true })}
              </div>
              <label>
                Full property address *
                <textarea
                  name="address"
                  required
                  placeholder="Included only in the WhatsApp message you choose to send"
                  maxLength={600}
                />
              </label>
              <div className="field-pair">
                {field("pin", "PIN code", {
                  required: true,
                  pattern: "[1-9][0-9]{5}",
                  maxLength: 6,
                })}
                {field("maps", "Google Maps URL", { type: "url" })}
              </div>
              <div className="field-pair">
                {field("area", "Land area (acres)", {
                  required: true,
                  type: "number",
                  min: "0.01",
                })}
                <label>
                  Measurement unit
                  <select name="unit"><option>acres</option></select>
                </label>
              </div>
              {field("price", "Expected price (₹)", {
                required: true,
                type: "number",
                min: "1",
                placeholder: "Total selling price in rupees",
              })}
              <label>
                Amenities
                <input
                  name="amenities"
                  maxLength={1000}
                  placeholder="Road access, water connection, parking…"
                />
              </label>
            </>
          )}
          {kind === "Buy" && (
            <>
              <div className="field-pair">
                {field("budget", "Budget range (₹)", {
                  placeholder: "e.g. ₹50 Lac – ₹1 Cr",
                })}
                {field("area", "Preferred area", {
                  placeholder: "e.g. 5 acres",
                })}
              </div>
              <div className="field-pair">
                {field("city", "City / district")}
                {field("state", "State")}
              </div>
            </>
          )}
          {kind === "Site Visit" && (
            <div className="field-pair">
              {field("reference", "Property reference ID", {
                required: true,
                placeholder: "VP-1001",
              })}
              {field("date", "Preferred date", {
                type: "date",
                required: true,
                min: new Date().toLocaleDateString("en-CA", {
                  timeZone: "Asia/Kolkata",
                }),
              })}
            </div>
          )}
          {kind !== "Site Visit" &&
            kind !== "Sell" &&
            field("reference", "Property reference (optional)", {
              placeholder: "If you have a property in mind",
            })}
          <label>
            {kind === "Sell"
              ? "Property description"
              : "Additional requirements / message"}
            <textarea
              name="requirements"
              rows={4}
              maxLength={4000}
              placeholder="Tell us a little more…"
            />
          </label>
        </div>
        <div data-step="3" hidden={kind === "Sell" && step !== 3}>
          {kind === "Sell" && (
            <>
              <div className="submission-review">
                <span className="eyebrow">YOUR PROPERTY AT A GLANCE</span>
                <h3>{review.title}</h3>
                <dl>
                  {[
                    ["Owner", review.name],
                    ["Mobile", review.phone],
                    [
                      "Location",
                      [review.location, review.city, review.state]
                        .filter(Boolean)
                        .join(", "),
                    ],
                    ["Area", `${review.area || ""} ${review.unit || ""}`],
                    [
                      "Expected price",
                      Number(review.price) > 0
                        ? "₹" + Number(review.price).toLocaleString("en-IN")
                        : "",
                    ],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="photo-handoff-note">
                <ImagePlus size={24} />
                <div>
                  <strong>Share photos in WhatsApp</strong>
                  <p>
                    After opening the chat, attach your property photos there.
                    Nothing is uploaded through this website.
                  </p>
                </div>
              </div>
              <p className="muted">
                Use Previous to check or change your details before continuing.
              </p>
            </>
          )}
          <label className="checkbox">
            <input name="consent" type="checkbox" required />
            <span>
              I agree to share these details with Sembora Group so the team
              can respond to my enquiry, and accept the{" "}
              <Link href="/privacy/">privacy policy</Link>.
              {kind === "Sell" &&
                " I confirm I am authorized to discuss this property."}
            </span>
          </label>
          <div className="honeypot" aria-hidden="true">
            <label>
              Website
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
        </div>
        {message && (
          <div className="form-message" role="alert">
            {message}
          </div>
        )}
        <div className="form-actions">
          {kind === "Sell" && step > 1 && (
            <Button
              variant="outline"
              type="button"
              onClick={() => setStep(step - 1)}
            >
              <ArrowLeft size={16} />
              Previous
            </Button>
          )}
          {kind === "Sell" && step < 3 ? (
            <Button type="button" onClick={next}>
              Continue
              <ArrowRight size={17} />
            </Button>
          ) : (
            <Button className="button-whatsapp" type="submit" disabled={!ready}>
              <WhatsAppIcon size={21} />
              {submitting ? "Saving enquiry…" : "Send enquiry"}
            </Button>
          )}
        </div>
        <p className="form-footnote">
          <ShieldCheck size={14} />
          Your enquiry is stored for Sembora Group to follow up.
        </p>
        <noscript>
          <p>
            Enable JavaScript to prepare your enquiry, or use the WhatsApp
            contact button.
          </p>
        </noscript>
      </form>
    </div>
  );
}
