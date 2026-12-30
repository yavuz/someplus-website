import { AppPageView } from "@/components/app-page/app-page";
import { appPageMetadata } from "@/lib/app-pages/metadata";

export const metadata = appPageMetadata("loopika", "tr");

export default function Page() {
  return <AppPageView slug="loopika" locale="tr" />;
}
