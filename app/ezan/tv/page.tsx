import { EzanGetPage, ezanGetMetadata } from "@/components/ezan-get";

export const metadata = ezanGetMetadata("tr", "tv");

export default function Page() {
  return <EzanGetPage locale="tr" page="tv" />;
}
