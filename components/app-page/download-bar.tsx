"use client";

import { useEffect, useRef, useState } from "react";
import { AppleMark, PlayMark, type StoreTargets } from "./store-links";
import styles from "./download-bar.module.css";

type Device = "ios" | "android" | "other";

const labels = {
  tr: { free: "Ücretsiz", get: "Ücretsiz indir", only: "Android için" },
  en: { free: "Free", get: "Download free", only: "For Android" },
  fr: { free: "Gratuit", get: "Télécharger", only: "Pour Android" },
  ru: { free: "Бесплатно", get: "Скачать", only: "Для Android" },
};

function detectDevice(): Device {
  const agent = navigator.userAgent;
  if (/Android/i.test(agent)) return "android";
  // iPadOS kendini Mac diye tanıtır; dokunmatik oluşu ele verir.
  if (/iPhone|iPad|iPod/i.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) return "ios";
  return "other";
}

/**
 * Telefonda ekranın altında duran indirme çubuğu. Cihazın mağazasını tek düğmede gösterir;
 * sayfadaki rozetler görünürken ([data-store-badges]) ve açılışta gizlidir.
 * Bilgisayardaki QR kodu ?get=1 ile gelir ve doğrudan mağazaya gider.
 */
export function DownloadBar({
  stores,
  icon,
  locale,
}: {
  stores: StoreTargets;
  icon: string;
  locale: keyof typeof labels;
}) {
  const [device, setDevice] = useState<Device>("other");
  const [hidden, setHidden] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const text = labels[locale];

  useEffect(() => {
    const current = detectDevice();
    setDevice(current);

    const target = current === "ios" ? stores.apple : current === "android" ? stores.google : undefined;
    if (target && new URLSearchParams(location.search).has("get")) {
      location.replace(target);
      return;
    }

    const badges = document.querySelectorAll("[data-store-badges]");
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setHidden(visible.size > 0);
    });
    badges.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [stores.apple, stores.google]);

  const showApple = stores.apple && (device !== "android" || !stores.google);
  const showGoogle = stores.google && (device !== "ios" || !stores.apple);
  const single = Boolean(showApple) !== Boolean(showGoogle);

  return (
    <div className={styles.bar} data-hidden={hidden || undefined} ref={ref} inert={hidden}>
      <img src={icon} alt="" width="44" height="44" />
      <span className={styles.name}>
        <strong>{stores.name}</strong>
        <small>{device === "ios" && !stores.apple ? text.only : text.free}</small>
      </span>
      {showApple && (
        <a href={stores.apple} data-umami-event={`${stores.slug}_app_store_click`} aria-label={`App Store: ${stores.name}`}>
          <AppleMark />
          {single ? text.get : "App Store"}
        </a>
      )}
      {showGoogle && (
        <a href={stores.google} data-umami-event={`${stores.slug}_google_play_click`} aria-label={`Google Play: ${stores.name}`}>
          <PlayMark />
          {single ? text.get : "Google Play"}
        </a>
      )}
    </div>
  );
}
