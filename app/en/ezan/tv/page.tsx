import { EzanGetPage, ezanGetMetadata } from "@/components/ezan-get";

export const metadata = ezanGetMetadata("en", "tv");

export default function Page() {
  return <EzanGetPage locale="en" page="tv" />;
}
