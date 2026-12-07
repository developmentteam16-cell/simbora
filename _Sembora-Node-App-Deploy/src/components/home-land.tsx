"use client";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { PropertyCard, useListings } from "./properties";
import { isBusinessLand } from "@/lib/data";

export function HomeLandShowcase() {
  const { data, loading, error } = useListings({ limit: "100" });
  const land = data.filter(isBusinessLand);
  const locations = Array.from(new Map(land.map((p) => [`${p.locality}|${p.city}`, { locality: p.locality, city: p.city }])).values()).slice(0, 8);
  const knownSearchAreas = [{ locality: "Sriperumbudur", city: "Kanchipuram" }, { locality: "Oragadam", city: "Kanchipuram" }, { locality: "Sulur", city: "Coimbatore" }, { locality: "Hosur", city: "Krishnagiri" }, { locality: "Perundurai", city: "Erode" }, { locality: "Gummidipoondi", city: "Tiruvallur" }];
  const places = locations.length ? locations : knownSearchAreas;

  return <>
    <section className="sembora-listings section">
      <div className="section-heading"><div><span className="eyebrow">SAMPLE TAMIL NADU LAND LISTINGS</span><h2>Explore acreage for business.</h2><p>Preview sample parcels for warehouses, showrooms and company use.</p></div><Link className="link-arrow" href="/properties/">View all land <ArrowUpRight size={17}/></Link></div>
      {loading ? <p className="sembora-listing-state">Loading Tamil Nadu land opportunities…</p> : error ? <p className="sembora-listing-state" role="status">Land listings are temporarily unavailable. <Link href="/buy/">Share your requirement <ArrowUpRight size={15}/></Link></p> : land.length ? <div className="property-grid sembora-land-grid">{land.slice(0, 3).map((p) => <PropertyCard key={p.id} p={p}/>)}</div> : <div className="sembora-listing-empty"><div><span className="eyebrow">YOUR REQUIREMENT CAN COME FIRST</span><h3>Looking for acreage in a specific area?</h3><p>Tell us the location, land size and intended use. We’ll connect you directly when a suitable landowner is available.</p></div><Link className="button button-gold" href="/buy/">Share a land requirement <ArrowUpRight size={17}/></Link></div>}
    </section>
    <section className="sembora-locations"><div className="sembora-locations-heading"><span className="eyebrow">EXPLORE LAND SEARCH AREAS</span><h2>Browse by place.</h2><p>Check current availability or tell us what location your company needs.</p></div><div className="sembora-location-pills">{places.map(({locality,city}) => <Link key={`${locality}-${city}`} href={`/properties/?location=${encodeURIComponent(locality)}`}><MapPin size={15}/><span>{locality}<small>{city}</small></span><ArrowUpRight size={15}/></Link>)}</div></section>
  </>;
}
