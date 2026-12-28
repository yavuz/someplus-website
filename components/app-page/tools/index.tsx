import type { PageLocale, ToolName } from "@/lib/app-pages";
import { DebtReminder } from "./debt-reminder";
import { NewsSources } from "./news-sources";
import { OvertimeCalculator } from "./overtime";
import { PhotoSizes } from "./photo-sizes";
import { SameFrame } from "./same-frame";
import { SplitCalculator } from "./split";
import { StrangerGuide } from "./stranger-guide";

/** Her sayfanın kendi konusunda işe yarayan bölümü. */
export function AppTool({ name, locale, slug }: { name: ToolName; locale: PageLocale; slug: string }) {
  const language = locale === "tr" ? "tr" : "en";
  switch (name) {
    case "stranger-guide":
      return <StrangerGuide locale={language} />;
    case "debt-reminder":
      return <DebtReminder locale={language} />;
    case "overtime":
      return <OvertimeCalculator locale={language} />;
    case "photo-sizes":
      return <PhotoSizes locale={language} />;
    case "same-frame":
      return <SameFrame locale={language} />;
    case "split":
      return <SplitCalculator />;
    case "news-sources":
      return <NewsSources locale={locale} slug={slug} />;
  }
}
