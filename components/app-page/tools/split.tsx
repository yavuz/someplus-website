"use client";

import { useState } from "react";
import { settle, toCents } from "./settle";
import styles from "./tools.module.css";

const money = (cents: number) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(cents / 100);

/** Potlo'nun Türkçe sayfası için; İngilizce sayfa potlo.someplus.work adresinde. */
export function SplitCalculator() {
  const [people, setPeople] = useState([
    { id: 1, name: "Ayşe", paid: "2400" },
    { id: 2, name: "Burak", paid: "900" },
    { id: 3, name: "Cem", paid: "0" },
    { id: 4, name: "Deniz", paid: "300" },
  ]);
  const label = (index: number) => people[index].name.trim() || `${index + 1}. kişi`;
  const paid = people.map((person) => toCents(person.paid));
  const total = paid.reduce((sum, value) => sum + value, 0);
  const payments = settle(paid);

  const update = (id: number, change: Partial<{ name: string; paid: string }>) =>
    setPeople(people.map((person) => (person.id === id ? { ...person, ...change } : person)));

  return (
    <div className={styles.panel}>
      <form className={styles.people} onSubmit={(event) => event.preventDefault()}>
        <div aria-hidden="true">
          <span>Kişi</span>
          <span>Ödediği (TL)</span>
        </div>
        {people.map((person, index) => (
          <div key={person.id}>
            <input
              aria-label={`${index + 1}. kişinin adı`}
              value={person.name}
              maxLength={24}
              autoComplete="off"
              onChange={(event) => update(person.id, { name: event.target.value })}
            />
            <input
              aria-label={`${label(index)} ne kadar ödedi`}
              inputMode="decimal"
              value={person.paid}
              onChange={(event) => update(person.id, { paid: event.target.value })}
            />
            <button
              type="button"
              aria-label={`${label(index)} kişisini çıkar`}
              disabled={people.length <= 2}
              onClick={() => setPeople(people.filter((item) => item.id !== person.id))}
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          className={styles.add}
          disabled={people.length >= 10}
          onClick={() => setPeople([...people, { id: Math.max(...people.map((item) => item.id)) + 1, name: "", paid: "0" }])}
        >
          Kişi ekle
        </button>
      </form>
      <div className={styles.result}>
        <output className={styles.total}>
          <small>Toplam {money(total)}, kişi başı</small>
          {money(Math.round(total / people.length))}
        </output>
        <ul className={styles.payments} aria-live="polite">
          {payments.length === 0 && <li>Kimsenin kimseye borcu yok.</li>}
          {payments.map((payment) => (
            <li key={`${payment.from}-${payment.to}`}>
              <span>
                <strong>{label(payment.from)}</strong> → <strong>{label(payment.to)}</strong>
              </span>
              <b>{money(payment.cents)}</b>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
