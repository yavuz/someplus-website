"use client";

import { useEffect, useState } from "react";
import styles from "./app-page.module.css";

/** Mağazalardaki bağlantılar Türkçe sayfaya gelir; dili Türkçe olmayana İngilizcesini önerir. */
export function LanguageHint({ href }: { href: string }) {
  const [target, setTarget] = useState<string>();

  useEffect(() => {
    const turkish = navigator.languages.some((language) => language.toLowerCase().startsWith("tr"));
    if (!turkish) setTarget(href + location.hash);
  }, [href]);

  return target ? (
    <a className={styles.languageHint} href={target} hrefLang="en" lang="en">
      This page is also available in English →
    </a>
  ) : null;
}
