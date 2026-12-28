"use client";

import { useState } from "react";
import styles from "./tools.module.css";

const copy = {
  tr: { before: "1. gün", after: "90. gün", label: "İlk gün ile 90. gün arasında kaydır" },
  en: { before: "Day 1", after: "Day 90", label: "Slide between day 1 and day 90" },
};

function Scene({ grown }: { grown: boolean }) {
  return (
    <svg viewBox="0 0 960 540" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
      <path fill={grown ? "#e9ecf6" : "#dcdff0"} d="M0 0h960v540H0z" />
      <path fill={grown ? "#fff7d6" : "#eef0fa"} d="M96 60h210v250H96z" />
      <path d="M96 185h210M201 60v250" stroke="#b9bdd8" strokeWidth="6" />
      <path fill="#c9b79f" d="M0 440h960v100H0z" />
      <path fill="#b8a48a" d="M0 440h960v8H0z" />
      {grown ? (
        <g>
          <path d="M480 350C478 260 488 170 470 74M478 300c-40-30-80-44-130-46M480 262c44-34 84-52 136-58M476 206c-34-32-66-50-108-60M476 170c36-34 66-52 106-62" stroke="#3b7a49" strokeWidth="9" strokeLinecap="round" fill="none" />
          <g fill="#4d9a5d">
            <path d="M348 254c-52 6-92-14-112-52 50-10 92 8 112 52ZM616 204c50 10 94-6 118-44-50-14-94 0-118 44ZM368 146c-46-4-78-30-86-68 46 0 78 26 86 68ZM582 108c44 0 78-22 92-58-44-6-78 16-92 58ZM470 80c-30-26-36-60-18-92 28 24 34 58 18 92Z" />
          </g>
          <g fill="#6cb97a">
            <path d="M400 268c-18 40-56 60-98 54 16-40 54-60 98-54ZM560 218c10 44 46 72 90 74-8-44-44-72-90-74ZM420 172c-14 32-44 50-80 48 12-34 44-52 80-48ZM534 130c14 32 46 48 80 42-14-32-44-48-80-42Z" />
          </g>
        </g>
      ) : (
        <g>
          <path d="M480 350c-2-30 2-56-4-84" stroke="#3b7a49" strokeWidth="8" strokeLinecap="round" fill="none" />
          <path fill="#6cb97a" d="M476 270c-32-2-54-20-60-48 32 0 54 18 60 48ZM478 282c30 0 52-16 60-42-32-4-54 12-60 42Z" />
        </g>
      )}
      <path fill="#cf6f4b" d="M396 344h168l-22 130a14 14 0 0 1-14 12h-96a14 14 0 0 1-14-12Z" />
      <path fill="#b95b39" d="M386 330h188a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8H386a8 8 0 0 1-8-8v-22a8 8 0 0 1 8-8Z" />
    </svg>
  );
}

export function SameFrame({ locale }: { locale: "tr" | "en" }) {
  const [value, setValue] = useState(50);
  const text = copy[locale];

  return (
    <div className={styles.compare} style={{ "--cut": `${value}%` } as React.CSSProperties}>
      <Scene grown />
      <div className={styles.compareBefore}>
        <Scene grown={false} />
      </div>
      <span className={styles.compareLeft}>{text.before}</span>
      <span className={styles.compareRight}>{text.after}</span>
      <i className={styles.compareLine} />
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        aria-label={text.label}
        onChange={(event) => setValue(Number(event.target.value))}
      />
    </div>
  );
}
