import { AppPageView } from "@/components/app-page/app-page";
import { appPageMetadata } from "@/lib/app-pages/metadata";

export const metadata = appPageMetadata("emeka", "en");

export default function Page() {
  return <AppPageView slug="emeka" locale="en" />;
}
