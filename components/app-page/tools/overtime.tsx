"use client";

import { useState } from "react";
import styles from "./tools.module.css";

/** Virgüllü ve boş girişleri de kabul eder. */
const toNumber = (value: string) => Math.max(0, Number(value.replace(",", ".")) || 0);

export function OvertimeCalculator({ locale }: { locale: "tr" | "en" }) {
  return locale === "tr" ? <Turkish /> : <Hourly />;
}

const lira = (value: number) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 2 }).format(value);

/** 4857 sayılı İş Kanunu md. 41 ve 47: saat ücreti = aylık / 225, mesai %50 zamlı, tatilde günlük ücret kadar ek. */
function Turkish() {
  const [monthly, setMonthly] = useState("45000");
  const [hours, setHours] = useState("10");
  const [days, setDays] = useState("0");
  const hourly = toNumber(monthly) / 225;
  const overtime = hourly * 1.5 * toNumber(hours);
  const holiday = (toNumber(monthly) / 30) * toNumber(days);

  return (
    <div className={styles.panel}>
      <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
        <label>
          Aylık brüt ücret (TL)
          <input inputMode="decimal" value={monthly} onChange={(event) => setMonthly(event.target.value)} />
        </label>
        <label>
          Fazla mesai (saat)
          <input inputMode="decimal" value={hours} onChange={(event) => setHours(event.target.value)} />
        </label>
        <label>
          Çalışılan resmî tatil (gün)
          <input inputMode="decimal" value={days} onChange={(event) => setDays(event.target.value)} />
        </label>
      </form>
      <div className={styles.result}>
        <output className={styles.total}>
          <small>Bu ay ek kazancın (brüt)</small>
          {lira(overtime + holiday)}
        </output>
        <dl className={styles.lines}>
          <div>
            <dt>Saat ücreti: aylık ÷ 225</dt>
            <dd>{lira(hourly)}</dd>
          </div>
          <div>
            <dt>Mesai: saat ücreti × 1,5 × {toNumber(hours)}</dt>
            <dd>{lira(overtime)}</dd>
          </div>
          <div>
            <dt>Resmî tatil: aylık ÷ 30 × {toNumber(days)}</dt>
            <dd>{lira(holiday)}</dd>
          </div>
        </dl>
        <p className={styles.fine}>
          Haftalık 45 saati aşan çalışma için 4857 sayılı İş Kanunu’nun 41. ve 47. maddelerindeki genel kural. Sözleşmen
          daha yüksek oran belirleyebilir; vergi ve kesintiler dahil değildir.
        </p>
      </div>
    </div>
  );
}

function Hourly() {
  const [rate, setRate] = useState("20");
  const [hours, setHours] = useState("4");
  const [regular, setRegular] = useState("40");
  const [multiplier, setMultiplier] = useState(1.5);
  const money = (value: number) => value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const base = toNumber(rate) * toNumber(regular);
  const overtime = toNumber(rate) * multiplier * toNumber(hours);

  return (
    <div className={styles.panel}>
      <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
        <label>
          Hourly rate
          <input inputMode="decimal" value={rate} onChange={(event) => setRate(event.target.value)} />
        </label>
        <label>
          Regular hours
          <input inputMode="decimal" value={regular} onChange={(event) => setRegular(event.target.value)} />
        </label>
        <label>
          Overtime hours
          <input inputMode="decimal" value={hours} onChange={(event) => setHours(event.target.value)} />
        </label>
        <fieldset>
          <legend>Overtime multiplier</legend>
          {[1.25, 1.5, 2].map((value) => (
            <label key={value} className={styles.chip}>
              <input type="radio" name="multiplier" checked={multiplier === value} onChange={() => setMultiplier(value)} />×{value}
            </label>
          ))}
        </fieldset>
      </form>
      <div className={styles.result}>
        <output className={styles.total}>
          <small>Total before deductions</small>
          {money(base + overtime)}
        </output>
        <dl className={styles.lines}>
          <div>
            <dt>
              Regular: {toNumber(rate)} × {toNumber(regular)}
            </dt>
            <dd>{money(base)}</dd>
          </div>
          <div>
            <dt>
              Overtime: {toNumber(rate)} × {multiplier} × {toNumber(hours)}
            </dt>
            <dd>{money(overtime)}</dd>
          </div>
        </dl>
        <p className={styles.fine}>In your own currency, before tax and deductions.</p>
      </div>
    </div>
  );
}
