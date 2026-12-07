"use client";
import Image from "next/image";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { categories, type Property, money } from "@/lib/data";
import { Button } from "./ui/button";
import { ShieldCheck, LogOut, Plus, Check, Trash2 } from "lucide-react";
type Lead = {
  id: string;
  reference: string;
  payload: Record<string, string>;
  photos?: string[];
  review_status?: string;
  property_id?: string;
  status: string;
  notes: string;
  created_at: string;
};
type Listing = Property & { published: boolean };
type Table =
  | "seller_submissions"
  | "buyer_enquiries"
  | "contact_enquiries"
  | "site_visit_requests";
const tables: Table[] = [
  "seller_submissions",
  "buyer_enquiries",
  "contact_enquiries",
  "site_visit_requests",
];
const tableLabels: Record<Table, string> = {
  seller_submissions: "Seller submissions",
  buyer_enquiries: "Buyer enquiries",
  contact_enquiries: "Contact enquiries",
  site_visit_requests: "Site visits",
};
export function Admin() {
  const [user, setUser] = useState(false);
  const [checking, setChecking] = useState(true);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [listings, setListings] = useState<Listing[]>([]);
  const [leads, setLeads] = useState<Record<Table, Lead[]>>({
    seller_submissions: [],
    buyer_enquiries: [],
    contact_enquiries: [],
    site_visit_requests: [],
  });
  const [tab, setTab] = useState<"properties" | Table>("properties");
  const [statusFilter, setStatusFilter] = useState("");
  const [editor, setEditor] = useState<
    (Partial<Listing> & { gallery?: string[] }) | null
  >(null);
  const load = useCallback(async () => {
    if (!supabase) return;
    const result = await Promise.all([
      supabase
        .from("properties")
        .select("*")
        .order("created_at", { ascending: false }),
      ...tables.map((t) =>
        supabase!.from(t).select("*").order("created_at", { ascending: false }),
      ),
    ]);
    const failed = result.find((r) => r.error);
    if (failed) {
      setMessage(
        "Could not load dashboard data. Check your admin authorization and database setup.",
      );
      return;
    }
    setListings(result[0].data || []);
    setLeads(
      Object.fromEntries(
        tables.map((t, i) => [t, result[i + 1].data || []]),
      ) as Record<Table, Lead[]>,
    );
  }, []);
  const check = useCallback(async () => {
    if (!supabase) {
      setChecking(false);
      return;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data, error } = await supabase
        .from("admin_profiles")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data && !error) {
        setUser(true);
        await load();
      } else {
        setUser(false);
        setMessage("This account is not an authorized administrator.");
      }
    } else setUser(false);
    setChecking(false);
  }, [load]);
  useEffect(() => {
    check();
    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setUser(false);
        setListings([]);
        setLeads({
          seller_submissions: [],
          buyer_enquiries: [],
          contact_enquiries: [],
          site_visit_requests: [],
        });
      }
    });
    return () => subscription.unsubscribe();
  }, [check]);
  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage("");
    const fd = new FormData(e.currentTarget);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
    });
    if (error) setMessage("Sign-in failed. Check your email and password.");
    else await check();
    setBusy(false);
  }
  async function mutate(
    action: () => PromiseLike<{ error: { message: string } | null }>,
  ) {
    setBusy(true);
    setMessage("");
    try {
      const { error } = await action();
      if (error) throw error;
      await load();
      setMessage("Changes saved.");
    } catch {
      setMessage("Unable to save changes. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  async function saveProperty(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) return;
    const fd = new FormData(e.currentTarget);
    const row = {
      title: String(fd.get("title")),
      locality: String(fd.get("locality")),
      city: String(fd.get("city")),
      district: String(fd.get("district") || ""),
      state: String(fd.get("state")),
      type: String(fd.get("type")),
      price: Number(fd.get("price")),
      area: Number(fd.get("area")),
      unit: String(fd.get("unit")),
      beds: Number(fd.get("beds")),
      image: String(fd.get("image")),
      description: String(fd.get("description")),
      amenities: String(fd.get("amenities"))
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      featured: fd.get("featured") === "on",
    };
    if (!/^https:\/\//.test(row.image)) {
      setMessage("Please add an HTTPS photo URL or upload a photo first.");
      return;
    }
    const gallery = String(fd.get("gallery") || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (
      gallery.length > 12 ||
      gallery.some((url) => !/^https:\/\//.test(url))
    ) {
      setMessage("Use up to 12 HTTPS gallery photo URLs.");
      return;
    }
    await mutate(async () => {
      const query = editor?.id
        ? supabase!.from("properties").update(row).eq("id", editor.id)
        : supabase!.from("properties").insert(row);
      const saved = await query.select("id").single();
      if (saved.error) return saved;
      setEditor((v) => ({ ...v, ...row, gallery, id: saved.data.id }));
      return supabase!.rpc("set_property_gallery", {
        listing_id: saved.data.id,
        urls: gallery,
      });
    });
  }
  async function editProperty(p: Listing) {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("property_images")
      .select("url")
      .eq("property_id", p.id)
      .order("position");
    if (error) {
      setMessage("Could not load gallery photographs.");
      return;
    }
    setEditor({ ...p, gallery: (data || []).map((row) => row.url) });
  }
  async function uploadPhoto(file: File, asGallery = false) {
    if (
      !supabase ||
      file.size > 5242880 ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    ) {
      setMessage("Select a JPEG, PNG or WebP smaller than 5 MB.");
      return;
    }
    setBusy(true);
    const path = `admin/${crypto.randomUUID()}.${file.type.split("/")[1]}`;
    const { error } = await supabase.storage
      .from("property-public")
      .upload(path, file, { contentType: file.type });
    if (error) setMessage("Photo upload failed.");
    else {
      const { data } = supabase.storage
        .from("property-public")
        .getPublicUrl(path);
      setEditor((v) =>
        asGallery
          ? { ...v, gallery: [...(v?.gallery || []), data.publicUrl] }
          : { ...v, image: data.publicUrl },
      );
    }
    setBusy(false);
  }
  if (!supabase)
    return (
      <div className="admin-notice">
        <ShieldCheck size={32} />
        <h2>Admin setup required.</h2>
        <p>
          The dashboard is ready for a Supabase connection. No private enquiries
          or seller information are available in demo mode.
        </p>
        <p>
          Follow the README to configure authentication, apply access policies,
          and authorize your administrator account.
        </p>
      </div>
    );
  if (checking)
    return (
      <section className="section">Checking administrator access…</section>
    );
  if (!user)
    return (
      <section className="admin-login">
        <ShieldCheck size={30} />
        <span className="eyebrow" style={{ marginTop: 20 }}>
          VARNIKHA · PRIVATE PORTAL
        </span>
        <h2>Welcome back.</h2>
        <p>Sign in with your authorized administrator account.</p>
        <form onSubmit={login}>
          <label>
            Email
            <input type="email" name="email" required autoComplete="username" />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
            />
          </label>
          <Button disabled={busy}>
            {busy ? "Signing in…" : "Sign in securely"}{" "}
            <ShieldCheck size={16} />
          </Button>
          {message && (
            <p className="admin-error" role="alert">
              {message}
            </p>
          )}
        </form>
      </section>
    );
  return (
    <section className="section">
      <div className="admin-header">
        <div>
          <span className="eyebrow">PRIVATE ADMINISTRATION</span>
          <h2>Your property workspace.</h2>
        </div>
        <Button variant="outline" onClick={() => supabase?.auth.signOut()}>
          <LogOut size={15} /> Sign out
        </Button>
      </div>
      <div className="stats">
        {[
          ["Total properties", listings.length],
          [
            "Active listings",
            listings.filter((p) => p.published && p.status === "Available")
              .length,
          ],
          [
            "Pending review",
            leads.seller_submissions.filter(
              (l) => l.review_status === "Pending Review",
            ).length,
          ],
          ["Buyer enquiries", leads.buyer_enquiries.length],
          ["Seller enquiries", leads.seller_submissions.length],
          ["Site visits", leads.site_visit_requests.length],
        ].map(([label, n]) => (
          <div key={label}>
            <strong>{n}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="admin-tabs">
        <button
          className={tab === "properties" ? "active" : ""}
          onClick={() => setTab("properties")}
        >
          Properties
        </button>
        {tables.map((t) => (
          <button
            className={tab === t ? "active" : ""}
            key={t}
            onClick={() => {
              setTab(t);
              setStatusFilter("");
            }}
          >
            {tableLabels[t]}
          </button>
        ))}
      </div>
      {message && (
        <p className="form-message" role="status">
          {message}
        </p>
      )}
      {tab === "properties" ? (
        <>
          <Button
            onClick={() => {
              setEditor({ unit: "sq ft", type: categories[0], beds: 0 });
              setMessage("");
            }}
          >
            <Plus size={16} /> Add property
          </Button>
          {editor && (
            <form
              key={editor.id || "new"}
              className="admin-editor"
              style={{ marginTop: 24 }}
              onSubmit={saveProperty}
            >
              <h3>{editor.id ? "Edit property" : "New property draft"}</h3>
              <p className="muted">
                Public details only. Never enter owner contact information or a
                private full address here.
              </p>
              <label>
                Title
                <input
                  name="title"
                  defaultValue={editor.title}
                  required
                  maxLength={150}
                />
              </label>
              <div className="field-pair">
                <label>
                  Public locality
                  <input
                    name="locality"
                    defaultValue={editor.locality}
                    required
                  />
                </label>
                <label>
                  Property type
                  <select name="type" defaultValue={editor.type}>
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="field-pair">
                <label>
                  City
                  <input name="city" defaultValue={editor.city} required />
                </label>
                <label>
                  State
                  <input name="state" defaultValue={editor.state} required />
                </label>
              </div>
              <div className="field-pair">
                <label>
                  Price (₹)
                  <input
                    name="price"
                    type="number"
                    min="1"
                    defaultValue={editor.price}
                    required
                  />
                </label>
                <label>
                  Area
                  <input
                    name="area"
                    type="number"
                    min="0.01"
                    step="any"
                    defaultValue={editor.area}
                    required
                  />
                </label>
              </div>
              <div className="field-pair">
                <label>
                  Unit
                  <select name="unit" defaultValue={editor.unit}>
                    {["sq ft", "sq yd", "cents", "acres"].map((u) => (
                      <option key={u}>{u}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Bedrooms
                  <input
                    name="beds"
                    type="number"
                    min="0"
                    defaultValue={editor.beds}
                  />
                </label>
              </div>
              <label>
                District
                <input name="district" defaultValue={editor.district} />
              </label>
              <label>
                Public cover photograph URL
                <input
                  key={editor.image}
                  name="image"
                  type="url"
                  defaultValue={editor.image}
                  required
                />
              </label>
              <label>
                Or upload a public photograph
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    e.target.files?.[0] && uploadPhoto(e.target.files[0])
                  }
                />
              </label>
              <label>
                Gallery photographs (one HTTPS URL per line, up to 12)
                <textarea
                  name="gallery"
                  value={editor.gallery?.join("\n") || ""}
                  onChange={(e) =>
                    setEditor((v) => ({
                      ...v,
                      gallery: e.target.value.split("\n"),
                    }))
                  }
                  rows={3}
                />
              </label>
              <label>
                Add a gallery photograph
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    e.target.files?.[0] && uploadPhoto(e.target.files[0], true)
                  }
                />
              </label>
              <label>
                Description
                <textarea
                  name="description"
                  defaultValue={editor.description}
                  required
                />
              </label>
              <label>
                Amenities (comma separated)
                <input
                  name="amenities"
                  defaultValue={editor.amenities?.join(", ")}
                />
              </label>
              <label className="checkbox">
                <input
                  name="featured"
                  type="checkbox"
                  defaultChecked={editor.featured}
                />{" "}
                Featured property
              </label>
              <div className="detail-actions">
                <Button disabled={busy}>Save draft / changes</Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditor(null)}
                >
                  Close editor
                </Button>
              </div>
            </form>
          )}
          <div style={{ marginTop: 25 }}>
            {listings.length === 0 && (
              <div className="empty">
                No listings yet. Add a property or review a seller submission.
              </div>
            )}
            {listings.map((p) => (
              <div className="admin-record" key={p.id}>
                <div className="record-top">
                  <div>
                    <h3>{p.title}</h3>
                    <p>
                      {p.id} · {p.locality}, {p.city} · {money(p.price)}
                    </p>
                  </div>
                  <span className="admin-status">
                    {p.published ? "Published" : "Draft"} · {p.status}
                  </span>
                </div>
                <div className="detail-actions">
                  <Button variant="outline" onClick={() => editProperty(p)}>
                    Edit
                  </Button>
                  <Button
                    disabled={busy || !p.image}
                    onClick={() =>
                      mutate(() =>
                        supabase!
                          .from("properties")
                          .update({ published: !p.published })
                          .eq("id", p.id),
                      )
                    }
                  >
                    {p.published ? "Unpublish" : "Publish"}
                  </Button>
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() =>
                      mutate(() =>
                        supabase!
                          .from("properties")
                          .update({
                            status: p.status === "Sold" ? "Available" : "Sold",
                          })
                          .eq("id", p.id),
                      )
                    }
                  >
                    Mark {p.status === "Sold" ? "available" : "sold"}
                  </Button>
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Delete ${p.title}? This cannot be undone.`,
                        )
                      )
                        mutate(() =>
                          supabase!.from("properties").delete().eq("id", p.id),
                        );
                    }}
                  >
                    <Trash2 size={14} /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <label style={{ maxWidth: 220 }}>
            Lead status
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              {["New", "Contacted", "In Progress", "Closed"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          {leads[tab]
            .filter((l) => !statusFilter || l.status === statusFilter)
            .map((l) => (
              <LeadCard
                key={l.id}
                lead={l}
                table={tab}
                busy={busy}
                onUpdate={mutate}
              />
            ))}
          {!leads[tab].length && (
            <div className="empty">No enquiries in this category yet.</div>
          )}
        </>
      )}
    </section>
  );
}
function LeadCard({
  lead,
  table,
  busy,
  onUpdate,
}: {
  lead: Lead;
  table: Table;
  busy: boolean;
  onUpdate: (
    f: () => PromiseLike<{ error: { message: string } | null }>,
  ) => Promise<void>;
}) {
  const [status, setStatus] = useState(lead.status);
  const [notes, setNotes] = useState(lead.notes);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState("");
  async function preview() {
    if (!supabase) return;
    const { data, error } = await supabase.storage
      .from("seller-private")
      .createSignedUrls(lead.photos || [], 120);
    if (error) setPhotoError("Unable to load private photographs.");
    else
      setPhotoUrls(
        data
          .map((d) => d.signedUrl)
          .filter((url): url is string => Boolean(url)),
      );
  }
  return (
    <div className="admin-record">
      <div className="record-top">
        <div>
          <h3>
            {lead.payload.name} · {lead.reference}
          </h3>
          <p>
            {new Date(lead.created_at).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            })}{" "}
            · {lead.payload.location}
          </p>
        </div>
        <span className="admin-status">
          {lead.review_status || lead.status}
        </span>
      </div>
      <details>
        <summary>View private contact & submission details</summary>
        <pre>
          {Object.entries(lead.payload)
            .filter(([k]) => !["website", "consent"].includes(k))
            .map(([k, v]) => `${k}: ${v}`)
            .join("\n")}
        </pre>
        <a className="link-arrow" href={`tel:${lead.payload.phone}`}>
          Call {lead.payload.phone}
        </a>
      </details>
      {table === "seller_submissions" && (
        <>
          <div className="detail-actions">
            {Boolean(lead.photos?.length) && (
              <Button variant="outline" onClick={preview}>
                Preview private photos ({lead.photos?.length})
              </Button>
            )}
            {lead.review_status === "Pending Review" && (
              <>
                <Button
                  disabled={busy}
                  onClick={() =>
                    onUpdate(() =>
                      supabase!.rpc("approve_submission", {
                        submission_id: lead.id,
                      }),
                    )
                  }
                >
                  <Check size={14} /> Approve into draft
                </Button>
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    onUpdate(() =>
                      supabase!
                        .from(table)
                        .update({ review_status: "Rejected" })
                        .eq("id", lead.id),
                    )
                  }
                >
                  Reject submission
                </Button>
              </>
            )}
          </div>
          {photoError && <p role="alert">{photoError}</p>}
          <div className="upload-previews">
            {photoUrls.map((url, i) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                <Image
                  width={85}
                  height={70}
                  src={url}
                  alt={`Private submitted photo ${i + 1}`}
                  style={{ width: 85, height: 70, objectFit: "cover" }}
                />
              </a>
            ))}
          </div>
          {lead.review_status === "Approved" && (
            <p className="muted">
              Draft: {lead.property_id}. Add an approved public photograph and
              review public details in Properties before publishing.
            </p>
          )}
        </>
      )}
      <form
        className="internal-note"
        onSubmit={(e) => {
          e.preventDefault();
          onUpdate(() =>
            supabase!.from(table).update({ status, notes }).eq("id", lead.id),
          );
        }}
      >
        <label>
          Internal notes
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={10000}
          />
        </label>
        <label>
          Lead status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {["New", "Contacted", "In Progress", "Closed"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <Button variant="outline" disabled={busy}>
          Save lead
        </Button>
      </form>
    </div>
  );
}
