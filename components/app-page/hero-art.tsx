import type { HeroArtName } from "@/lib/app-pages";
import styles from "./hero-art.module.css";

/** Telefonların arkasındaki çizim: her uygulamanın kendi işinden gelen tek bir motif. */
export function HeroArt({ name }: { name: HeroArtName }) {
  return (
    <svg className={`${styles.art} ${styles[name]}`} viewBox="0 0 640 640" fill="none" aria-hidden="true">
      {drawings[name]}
    </svg>
  );
}

const drawings: Record<HeroArtName, React.ReactNode> = {
  radar: (
    <>
      {[90, 160, 230, 300].map((r) => (
        <circle key={r} cx="320" cy="320" r={r} stroke="#c03a65" strokeOpacity={0.42 - r / 1000} strokeWidth="2" />
      ))}
      <g className={styles.sweep}>
        <path d="M320 320V20a300 300 0 0 1 212 88Z" fill="#c03a65" fillOpacity=".13" />
      </g>
      <circle cx="534" cy="206" r="9" fill="#c03a65" className={styles.blip} />
      <circle cx="98" cy="388" r="7" fill="#e08a2c" className={styles.blip} style={{ animationDelay: "1.6s" }} />
    </>
  ),
  ledger: (
    <>
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} d={`M0 ${40 + i * 46}H640`} stroke="#0b7a70" strokeOpacity=".2" strokeWidth="1.5" />
      ))}
      <path d="M92 0V640" stroke="#e2574c" strokeOpacity=".45" strokeWidth="2" />
      <path d="m30 98 9 10 18-22M30 190l9 10 18-22M30 282l9 10 18-22" stroke="#0b7a70" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  shifts: (
    <>
      {Array.from({ length: 42 }, (_, i) => {
        const night = [9, 10, 23, 24, 37].includes(i);
        const off = i % 7 > 4;
        return (
          <rect
            key={i}
            x={14 + (i % 7) * 89}
            y={30 + Math.floor(i / 7) * 98}
            width="76"
            height="84"
            rx="16"
            fill={off ? "none" : night ? "#0d1512" : "#3ddc97"}
            stroke={off ? "#0d1512" : "none"}
            strokeOpacity=".16"
            strokeWidth="2"
            opacity={off ? 1 : night ? 0.9 : 0.75}
          />
        );
      })}
    </>
  ),
  measure: (
    <>
      <path d="M40 130V40h90M510 40h90v90M600 510v90h-90M130 600H40v-90" stroke="#ffc857" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M0 168h640M0 470h640" stroke="#7f97ff" strokeWidth="2" strokeDasharray="10 10" />
      <path d="M0 292h640" stroke="#35d58a" strokeWidth="2" strokeDasharray="10 10" />
      <path d="M22 168v302m-9-290 9-12 9 12m-18 278 9 12 9-12" stroke="#7f97ff" strokeWidth="2" />
    </>
  ),
  frames: (
    <>
      <rect x="40" y="96" width="400" height="470" rx="60" fill="#4335c9" />
      <rect x="190" y="30" width="410" height="480" rx="60" fill="#d4f25a" fillOpacity=".9" />
      <path d="M190 156a60 60 0 0 1 60-60h130a60 60 0 0 1 60 60v294a60 60 0 0 1-60 60H250a60 60 0 0 1-60-60Z" fill="#3a3658" />
    </>
  ),
  coins: (
    <>
      <circle cx="250" cy="270" r="214" fill="#fff" fillOpacity=".12" />
      <circle cx="420" cy="350" r="196" fill="#fff" fillOpacity=".12" />
      <circle cx="520" cy="150" r="92" fill="#ffd7bd" fillOpacity=".9" />
      <path d="M520 150V58a92 92 0 0 1 80 138Z" fill="#b84a16" />
    </>
  ),
  paint: (
    <>
      {[0, 1, 2, 3, 4].flatMap((y) => [0, 1, 2, 3, 4].map((x) => (
        <rect key={x + ':' + y} x={36 + x * 115} y={36 + y * 115} width="100" height="100" rx="23" fill={["#7ca5ff", "#f6b258", "#72caa0", "#c0a4ed"][(x + y * 2) % 4]} opacity=".55" />
      )))}
    </>
  ),
  line: (
    <>
      {[0,1,2,3,4,5].map(i => <g key={i} stroke="#6b83cc" opacity=".23"><path d={`M${70+i*100} 50V590`}/><path d={`M50 ${70+i*100}H590`}/></g>)}
      <path d="M70 170H270V370H470V170H570" stroke="#576ed4" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M70 470H170V270H370V570H570" stroke="#51ba98" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="70" cy="170" r="35" fill="#576ed4"/><circle cx="570" cy="570" r="35" fill="#51ba98"/>
    </>
  ),
  columns: (
    <>
      <rect x="20" y="40" width="600" height="14" fill="#fff" />
      <rect x="20" y="66" width="600" height="3" fill="#fff" />
      {[20, 225, 430].map((x) =>
        Array.from({ length: 20 }, (_, i) => (
          <rect key={`${x}-${i}`} x={x} y={100 + i * 26} width={i % 5 === 4 ? 110 : 190} height="8" rx="2" fill="#fff" fillOpacity=".2" />
        )),
      )}
    </>
  ),
};
