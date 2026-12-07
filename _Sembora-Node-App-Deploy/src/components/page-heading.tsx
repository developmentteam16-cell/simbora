import Link from "next/link";
export function PageHeading({
  label,
  title,
  text,
}: {
  label: string;
  title: string;
  text: string;
}) {
  return (
    <section className="page-heading">
      <div className="breadcrumb">
        <Link href="/">Home</Link> / {label}
      </div>
      <span className="eyebrow">{label.toUpperCase()}</span>
      <h1>{title}</h1>
      <p>{text}</p>
    </section>
  );
}
