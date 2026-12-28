import { graph } from "@/lib/structured-data";

export function JsonLd({ items }: { items: object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph(items) }} />;
}
