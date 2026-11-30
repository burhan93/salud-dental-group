// Emits JSON-LD exactly as it appeared on the original page (Yoast graph + custom blocks).
export default function JsonLd({ json, className }) {
  return <script type="application/ld+json" className={className} dangerouslySetInnerHTML={{ __html: json }} />;
}
