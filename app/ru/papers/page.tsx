import { AppPageView } from "@/components/app-page/app-page";
import { appPageMetadata } from "@/lib/app-pages/metadata";

export const metadata = appPageMetadata("papers-ru", "ru");

export default function Page() {
  return <AppPageView slug="papers-ru" locale="ru" />;
}
