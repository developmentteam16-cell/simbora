import Link from "next/link";
export default function NotFound() {
  return (
    <section className="section empty">
      <span className="eyebrow">404 · A DIFFERENT TURN</span>
      <h1>Let’s get you back to possibilities.</h1>
      <p>This page could not be found.</p>
      <Link className="button button-gold" href="/properties/">
        Explore properties
      </Link>
    </section>
  );
}
