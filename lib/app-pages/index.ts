import { blupo } from "./blupo";
import { loopika } from "./loopika";
import { emeka } from "./emeka";
import { framesake } from "./framesake";
import { gundem } from "./gundem";
import { okshot } from "./okshot";
import { papersAu, papersFr, papersRu } from "./papers";
import { potlo } from "./potlo";
import { radar } from "./radar";
import { teznot } from "./teznot";
import type { AppPage } from "./types";

export * from "./types";

/** Ortak şablonla yapılan uygulama sayfaları. Ezan ve Solaya'nın kendi bileşenleri var. */
export const appPages: AppPage[] = [radar, teznot, emeka, okshot, framesake, potlo, gundem, papersAu, papersFr, papersRu, blupo, loopika];

export function getAppPage(slug: string): AppPage {
  const page = appPages.find((item) => item.slug === slug);
  if (!page) throw new Error(`Unknown app page: ${slug}`);
  return page;
}
