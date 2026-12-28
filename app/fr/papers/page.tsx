import { AppPageView } from "@/components/app-page/app-page";
import { appPageMetadata } from "@/lib/app-pages/metadata";

export const metadata = appPageMetadata("papers-fr", "fr");

export default function Page() {
  return <AppPageView slug="papers-fr" locale="fr" />;
}
