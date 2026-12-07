"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin,
  ArrowUpRight,
  Heart,
  Expand,
  BedDouble,
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { categories, isBusinessLand, money, properties as demoProperties, type Property } from "@/lib/data";
import { apiUrl, basePath } from "@/lib/business";
import { useMemo } from "react";
import { useSavedProperties } from "./saved-properties";
export function useListings(filters: Record<string, string> = {}) {
  const query = useMemo(() => new URLSearchParams(filters).toString(), [filters]);
  const [data, setData] = useState<Property[]>(filters.builder_projects ? [] : demoProperties);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    setError("");
    fetch(`${apiUrl("/properties")}${query ? `?${query}` : "?limit=6"}`, { signal: controller.signal })
      .then(async (response) => {
        let payload: { data?: Record<string, unknown>[]; error?: string };
        try { payload = await response.json(); }
        catch { throw new Error("The property service is not available yet."); }
        if (!response.ok) throw new Error(payload.error || "Could not load properties");
        return payload.data as Record<string, unknown>[];
      })
      .then((rows) => {
        const liveRows = rows.map((row) => ({
        id: String(row.property_reference || row.id), title: String(row.title), locality: String(row.locality),
        city: String(row.city), state: String(row.state), district: String(row.district || ""),
        created_at: String(row.created_at || ""), type: String(row.property_type), price: Number(row.price),
        area: Number(row.land_area || 0), unit: String(row.area_unit || ""), beds: Number(row.bedrooms || 0),
        image: String(row.image || "/property-placeholder.svg"), featured: Boolean(Number(row.is_featured)),
        status: row.status === "Published" ? "Available" : String(row.status), description: String(row.description || ""),
        amenities: Array.isArray(row.amenities) ? row.amenities.map(String) : (() => { try { return JSON.parse(String(row.amenities || "[]")); } catch { return []; } })(),
        demo: String(row.launch_status || "").toLowerCase() === "demo",
      })).filter((p) => /tamil\s*nadu/i.test(p.state)) as Property[];
        const params = new URLSearchParams(query);
        const text = (value: string) => value.trim().toLowerCase();
        const localRows = params.has("builder_projects") ? [] : demoProperties.filter((p) => {
          const propertyType = params.get("property_type") || params.get("type") || "";
          const location = params.get("location") || "";
          return (!propertyType || propertyType.toLowerCase() === "land" || text(p.type).includes(text(propertyType)))
            && (!location || [p.state, p.district || "", p.city, p.locality].some((part) => text(part).includes(text(location))))
            && (!params.get("state") || text(p.state).includes(text(params.get("state")!)))
            && (!params.get("district") || text(p.district || "").includes(text(params.get("district")!)))
            && (!params.get("city") || text(p.city).includes(text(params.get("city")!)))
            && (!params.get("locality") || text(p.locality).includes(text(params.get("locality")!)))
            && (!params.get("min_price") || p.price >= Number(params.get("min_price")))
            && (!(params.get("max_price") || params.get("max")) || p.price <= Number(params.get("max_price") || params.get("max")))
            && (!params.get("min_area") || p.area >= Number(params.get("min_area")))
            && (!params.has("under99") || p.price < 9900000)
            && (!params.has("featured") || p.featured);
        });
        const liveIds = new Set(liveRows.map((p) => p.id));
        setData([...liveRows, ...localRows.filter((p) => !liveIds.has(p.id))]);
      })
      .catch((reason: Error) => { if (reason.name !== "AbortError") { setData(demoProperties.filter((p) => isBusinessLand(p))); setError(""); } })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [query]);
  return { data, loading, error };
}
export function PropertyCard({ p }: { p: Property }) {
  const { ids, toggle: toggleSaved } = useSavedProperties();
  const saved = ids.includes(p.id);
  const toggle = () => toggleSaved(p.id);
  return (
    <article className="property-card">
      <div className="card-image">
        <Link href={`/property/?id=${encodeURIComponent(p.id)}`}>
          <Image
            src={p.image}
            alt={`${p.type} in ${p.locality}`}
            fill
            sizes="(max-width: 700px) 100vw, 33vw"
          />
        </Link>
        <span className="card-badge">
          {p.demo ? "Demo listing" : p.status}
        </span>
        <button
          className={`save ${saved ? "saved" : ""}`}
          onClick={toggle}
          aria-label={saved ? "Remove from saved properties" : "Save property"}
          aria-pressed={saved}
        >
          <Heart size={17} fill={saved ? "currentColor" : "none"} />
        </button>
        {p.featured && <span className="featured-badge">FEATURED LAND</span>}
      </div>
      <div className="card-body">
        <div className="card-top">
          <span>{p.type}</span>
          <strong>{money(p.price)}</strong>
        </div>
        <Link href={`/property/?id=${encodeURIComponent(p.id)}`}>
          <h3>{p.title}</h3>
        </Link>
        <p className="location">
          <MapPin size={14} />
          {p.locality}, {p.city}
        </p>
        <div className="card-bottom">
          <span>
            <Expand size={15} />
            {p.area.toLocaleString("en-IN")} {p.unit}
          </span>
          {p.beds > 0 && (
            <span>
              <BedDouble size={16} />
              {p.beds} Beds
            </span>
          )}
          <Link
            href={`/property/?id=${encodeURIComponent(p.id)}`}
            aria-label={`View ${p.title}`}
          >
            <ArrowUpRight size={20} />
          </Link>
        </div>
        <div className="home-card-actions"><Link href={`/property/?id=${encodeURIComponent(p.id)}`}>View Details</Link><Link href={`/property/?id=${encodeURIComponent(p.id)}#enquiry`}>Enquire Now</Link></div>
      </div>
    </article>
  );
}
export function SearchWidget() {
  const [propertyType, setPropertyType] = useState("Villas");
  const [budget, setBudget] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [location, setLocation] = useState("");
  const [locations, setLocations] = useState<{ locality: string; city: string }[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    setLocations([]);
    setLocation("");
    fetch(`${apiUrl("/locations")}?property_type=${encodeURIComponent(propertyType)}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((body: { data?: { locality: string; city: string }[] }) => setLocations(body.data || []))
      .catch((error: Error) => { if (error.name !== "AbortError") setLocations([]); });
    return () => controller.abort();
  }, [propertyType]);
  return (
    <form className="search-widget" action={`${basePath}/properties/`}>
      <div className="search-tabs" role="tablist" aria-label="Property type">{["Villas", "Apartments", "Open Plots", "Independent Houses"].map((type) => <button type="button" role="tab" aria-selected={propertyType === type} className={propertyType === type ? "active" : ""} key={type} onClick={() => setPropertyType(type)}>{type}</button>)}</div>
      <input type="hidden" name="type" value={propertyType} />
      <div className="search-fields">
        <label aria-label="Select location"><MapPin size={14} /><select name="location" value={location} onChange={(event)=>setLocation(event.target.value)}><option value="">{locations.length ? "Select Location" : "No locations yet"}</option>{locations.map((place) => <option key={`${place.locality}-${place.city}`} value={place.locality}>{place.locality}, {place.city}</option>)}</select></label>
        <label aria-label="Your budget"><select value={budget} onChange={(event) => setBudget(event.target.value)}>
            <option value="">Any budget</option>
            <option value="5000000">Up to ₹50 Lac</option>
            <option value="10000000">Up to ₹1 Cr</option>
            <option value="30000000">Up to ₹3 Cr</option>
            <option value="50000000">Up to ₹5 Cr</option>
          </select>{budget && <input type="hidden" name="max" value={budget} />}</label>
        <label aria-label="Bedrooms"><select value={bedrooms} onChange={(event) => setBedrooms(event.target.value)}><option value="">Any BHK</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} BHK</option>)}</select>{bedrooms && <input type="hidden" name="min_bedrooms" value={bedrooms} />}</label>
        <button className="button button-gold">
          <Search size={17} /> Search Projects
        </button>
      </div>
    </form>
  );
}
export function Featured() {
  const { data, loading, error } = useListings({ newest: "1", limit: "3" });
  return (
    <>
      {loading ? (
        <p>Loading properties…</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : data.length ? (
        <div
          className="property-grid featured-track"
          role="region"
          aria-label="Featured properties, scroll to explore"
          tabIndex={0}
        >
          {[...data]
            .sort((a, b) => Number(b.featured) - Number(a.featured))
            .slice(0, 3)
            .map((p) => (
              <PropertyCard key={p.id} p={p} />
            ))}
        </div>
      ) : (
        <div className="empty">
          New possibilities are on their way.{" "}
          <Link href="/buy/">Share your requirements →</Link>
        </div>
      )}
    </>
  );
}
export function PropertyCollections(){
  const {data,loading,error}=useListings({limit:"12"});
  const groups=[["Villas","Private spaces, thoughtfully planned."],["Apartments","Comfortable homes with room to grow."],["Open Plots","Find the space to build your next chapter."]];
  if(loading)return <section className="home-collections"><p>Finding current properties…</p></section>;
  if(error)return <section className="home-collections"><p role="alert">{error}</p></section>;
  return <div className="home-collections">{groups.map(([type,description])=>{const items=data.filter((p)=>p.type.toLowerCase().includes(type.toLowerCase())).slice(0,3);return <section className="home-collection" key={type}><div className="section-heading"><div><span className="eyebrow">EXPLORE {type.toUpperCase()}</span><h2>{type}</h2><p>{description}</p></div><Link className="link-arrow" href={`/properties/?type=${encodeURIComponent(type)}`}>View all <ArrowUpRight size={16}/></Link></div>{items.length?<div className="property-grid">{items.map((p)=><PropertyCard key={p.id} p={p}/>)}</div>:<div className="empty">New {type.toLowerCase()} listings are coming soon.</div>}</section>;})}</div>;
}
export function BuilderProjects(){
  const {data,loading,error}=useListings({builder_projects:"1",limit:"12"});
  const [slide,setSlide]=useState(0),[animate,setAnimate]=useState(true),[paused,setPaused]=useState(false);
  useEffect(()=>{if(data.length<2||paused)return;const timer=window.setInterval(()=>setSlide((current)=>current+1),4200);return()=>window.clearInterval(timer);},[data.length,paused]);
  function finishSlide(){if(data.length&&slide===data.length){setAnimate(false);setSlide(0);requestAnimationFrame(()=>requestAnimationFrame(()=>setAnimate(true)));}}
  function step(direction:number){setAnimate(true);setSlide((current)=>{if(!data.length)return 0;const next=current+direction;if(next<0)return data.length-1;if(next>=data.length)return data.length;return next;});}
  return <section className="section builder-projects-section"><div className="section-heading"><div><span className="eyebrow">FROM OUR BUILDER PARTNERS</span><h2>Builder projects</h2><p>New homes and communities shared by verified developers.</p></div><Link className="link-arrow" href="/properties/">Explore all projects <ArrowUpRight size={17}/></Link></div>{loading?<p>Loading builder projects…</p>:error?<p role="alert">{error}</p>:data.length?<div className="builder-carousel" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}><button className="builder-carousel-arrow previous" type="button" onClick={()=>step(-1)} aria-label="Previous builder project"><ChevronLeft/></button><div className="builder-carousel-window"><div className="builder-carousel-track" style={{transform:`translateX(-${slide*100}%)`,transition:animate?"transform .55s cubic-bezier(.22,.72,.24,1)":"none"}} onTransitionEnd={finishSlide}>{[...data,data[0]].map((p,index)=><div className="builder-carousel-slide" key={`${p.id}-${index}`}><PropertyCard p={p}/></div>)}</div></div><button className="builder-carousel-arrow next" type="button" onClick={()=>step(1)} aria-label="Next builder project"><ChevronRight/></button><div className="builder-carousel-dots">{data.map((p,index)=><button key={p.id} type="button" aria-label={`Show builder project ${index+1}`} aria-current={index===slide%data.length} className={index===slide%data.length?"active":""} onClick={()=>{setAnimate(true);setSlide(index);}}/>)}</div></div>:<div className="builder-projects-empty"><strong>Builder projects are on the way.</strong><span>Approved partner listings will appear here as they become available.</span></div>}</section>;
}
export function Under99Properties({ compact = false }: { compact?: boolean }) {
  const { data, loading, error } = useListings({ under99: "1", limit: compact ? "3" : "12" });
  if (loading) return <p>Loading properties…</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!data.length) return <div className="empty">No published properties below ₹99 lakhs are available right now.</div>;
  return <div className="property-grid">{data.map((p) => <PropertyCard key={p.id} p={p} />)}</div>;
}
export function Listings() {
  const [location, setLocation] = useState("");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [locality, setLocality] = useState("");
  const [purpose, setPurpose] = useState("Buy");
  const [type, setType] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [status, setStatus] = useState("");
  const [area, setArea] = useState("");
  const [unit, setUnit] = useState("acres");
  const [sort, setSort] = useState("newest");
  const [savedOnly, setSavedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const filters = useMemo(() => ({ location, state, district, city, locality, purpose, property_type: type || "land", min_price: min, max_price: max, min_area: area, page: String(page), limit: "100" }), [location, state, district, city, locality, purpose, type, min, max, area, page]);
  const { data, loading, error } = useListings(filters);
  const { ids: savedIds } = useSavedProperties();
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setLocation(q.get("location") || "");
    setState(q.get("state") || "");
    setDistrict(q.get("district") || "");
    setCity(q.get("city") || "");
    setLocality(q.get("locality") || "");
    setType(q.get("type") || "");
    setMax(q.get("max") || "");
  }, []);
  const matches = (value: string, target: string) => !value || target.toLowerCase().includes(value.trim().toLowerCase());
  const filtered = data
    .filter((p) => isBusinessLand(p)
      && matches(location, `${p.locality} ${p.city} ${p.district || ""} ${p.state}`)
      && matches(state, p.state)
      && matches(district, p.district || "")
      && matches(city, p.city)
      && matches(locality, p.locality)
      && matches(type, p.type)
      && (!min || p.price >= Number(min))
      && (!max || p.price <= Number(max))
      && (!status || p.status === status)
      && (!area || (p.unit === unit && p.area >= +area))
      && (!savedOnly || savedIds.includes(p.id)))
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : new Date(b.created_at || 0).getTime() -
              new Date(a.created_at || 0).getTime() || b.id.localeCompare(a.id),
    );
  return (
    <section className="section listing-section">
      <div className="demo-note">Demo listings are shown for website preview only. Sample locations, prices and images are illustrative; no parcel is represented as a verified offer. Real listings will be confirmed with the landowner.</div>
      <div className="filter-layout">
        <aside className="filters">
          <h3>
            <SlidersHorizontal size={18} /> Refine your search
          </h3>
          <label>
            Location
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, locality, district, state"
            />
          </label>
          <label>Listing purpose<select value={purpose} onChange={(e) => { setPurpose(e.target.value); setPage(1); }}><option value="Buy">Buy</option><option value="Sell">Sell</option></select></label>
          <label>State<input value={state} onChange={(e) => { setState(e.target.value); setPage(1); }} placeholder="State" /></label>
          <label>District<input value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }} placeholder="District" /></label>
          <label>City<input value={city} onChange={(e) => { setCity(e.target.value); setPage(1); }} placeholder="City" /></label>
          <label>Locality<input value={locality} onChange={(e) => { setLocality(e.target.value); setPage(1); }} placeholder="Locality" /></label>
          <label>
            Property type
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">All business land</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <div className="field-pair">
            <label>
              Min. price (₹)
              <input
                type="number"
                min="0"
                value={min}
                onChange={(e) => setMin(e.target.value)}
              />
            </label>
            <label>
              Max. price (₹)
              <input
                type="number"
                min="0"
                value={max}
                onChange={(e) => setMax(e.target.value)}
              />
            </label>
          </div>
          <div className="field-pair">
            <label>
              Min. area
              <input
                type="number"
                min="0"
                value={area}
                onChange={(e) => setArea(e.target.value)}
              />
            </label>
            <label>
              Unit
              <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                {["acres"].map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              <option>Available</option>
              <option>Sold</option>
            </select>
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={savedOnly}
              onChange={(e) => {
                setSavedOnly(e.target.checked);
              }}
            />{" "}
            Shortlisted this visit
          </label>
          <button
            className="text-button"
            onClick={() => {
              setLocation("");
              setState("");
              setDistrict("");
              setCity("");
              setLocality("");
              setPurpose("Buy");
              setType("");
              setMin("");
              setMax("");
              setArea("");
              setStatus("");
              setSavedOnly(false);
              setPage(1);
            }}
          >
            <X size={14} /> Clear filters
          </button>
        </aside>
        <div>
          <div className="results-toolbar">
            <p>
              <strong>{filtered.length}</strong> commercial land parcels
            </p>
            <label className="sort-label">
              Sort by{" "}
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="newest">Newest first</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </label>
          </div>
          {loading ? (
            <p>Loading properties…</p>
          ) : error ? (
            <p role="alert">{error}</p>
          ) : filtered.length ? (
            <div className="property-grid results-grid">
              {filtered.map((p) => (
                <PropertyCard key={p.id} p={p} />
              ))}
            </div>
          ) : (
            <div className="empty">
              <Search size={32} />
              <h3>No published land listings match yet.</h3>
              <p>Try another location or share the acreage and business use you need.</p>
              <Link className="button button-gold" href="/buy/">
                Tell us your requirements
              </Link>
            </div>
          )}
          {!loading && filtered.length >= 100 && <div className="pagination"><button className="button button-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page}</span><button className="button button-outline" onClick={() => setPage(page + 1)}>Next</button></div>}
        </div>
      </div>
    </section>
  );
}
