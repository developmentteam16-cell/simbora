"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, X, Phone, Instagram } from "lucide-react";
import { business, whatsapp } from "@/lib/business";
import { WhatsAppIcon } from "./whatsapp-icon";

const instagram = "https://www.instagram.com/sembora_group?cnvx=OGpkYzF2NDdncjJo";
export function Logo() {
  return <Link href="/" className="brand sembora-brand" aria-label="Sembora Group home"><span className="brand-mark sembora-brand-mark"><Image src="/sembora-monogram.png" alt="" width={64} height={52}/></span><span className="sembora-wordmark">SEMBORA<small>LAND ADVISORY</small></span></Link>;
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const links = [["/", "Home"], ["/properties/", "Land Listings"], ["/buy/", "Find Land"], ["/sell/", "Offer Land"], ["/about/", "Our Approach"], ["/contact/", "Contact"]];
  return <><div className="topbar sembora-topbar"><span>DIRECT LAND ADVISORY · INDIA</span><a href={`tel:${business.phone}`}><Phone size={13}/> +91 99401 52805 <span>· Let’s talk</span></a><a href={instagram} target="_blank" rel="noreferrer" aria-label="Sembora Group on Instagram"><Instagram size={15}/> Instagram</a></div><header className="sembora-header"><div className="nav-wrap"><Logo/><nav className={open?"open":""} aria-label="Main navigation">{links.map(([href,label])=><Link key={href} href={href} prefetch className={path===href?"active":""} aria-current={path===href?"page":undefined} onClick={()=>setOpen(false)}>{label}</Link>)}</nav><a className="nav-cta sembora-nav-cta" href={whatsapp("Hello Sembora Group, I would like to discuss a land requirement.")}>Speak with our team <ArrowUpRight size={16}/></a><button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}>{open?<X/>:<Menu/>}</button></div></header><main id="content">{children}</main><footer className="sembora-footer"><div className="footer-top"><div><Logo/><p>Direct land connections for business.<br/>Land. Legacy. Leadership.</p><div className="footer-contact"><a href={`tel:${business.phone}`}><Phone size={16}/>+91 99401 52805</a><a href={whatsapp("Hello Sembora Group, I would like to discuss a land requirement.")}><WhatsAppIcon size={19}/>WhatsApp us</a><a href={instagram} target="_blank" rel="noreferrer"><Instagram size={17}/>Instagram</a></div></div><div><h4>Explore</h4><Link href="/buy/">Find land for business</Link><Link href="/sell/">Offer land</Link><Link href="/about/">Our approach</Link></div><div><h4>Get in touch</h4><Link href="/contact/">Contact Sembora</Link><Link href="/privacy/">Privacy policy</Link><Link href="/admin/">Admin login</Link><a href={whatsapp("Hello Sembora Group, I have a question.")}>WhatsApp</a></div><div className="footer-note"><h4>Clear conversations.<br/>Documented decisions.</h4><p>Our team can guide you through the next step.</p><Link href="/contact/">Start a conversation <ArrowUpRight size={16}/></Link></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Sembora Group. All rights reserved.</span><span>Land Advisory · India</span></div></footer><a className="whatsapp" href={whatsapp("Hello Sembora Group, I would like to discuss a large land requirement.")} aria-label="Contact Sembora Group via WhatsApp"><WhatsAppIcon size={29}/></a></>;
}
