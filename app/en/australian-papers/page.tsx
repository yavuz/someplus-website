import { AppPageView } from "@/components/app-page/app-page";
import { appPageMetadata } from "@/lib/app-pages/metadata";

export const metadata = appPageMetadata("papers-au", "en");

export default function Page() {
  return <AppPageView slug="papers-au" locale="en" />;
}
