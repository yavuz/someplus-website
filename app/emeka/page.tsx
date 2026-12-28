import { AppPageView } from "@/components/app-page/app-page";
import { appPageMetadata } from "@/lib/app-pages/metadata";

export const metadata = appPageMetadata("emeka", "tr");

export default function Page() {
  return <AppPageView slug="emeka" locale="tr" />;
}
