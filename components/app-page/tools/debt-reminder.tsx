"use client";

import { useState } from "react";
import styles from "./tools.module.css";

type Tone = "kind" | "short" | "formal";
type Values = { name: string; amount: string; job: string; sender: string };

const copy = {
  tr: {
    fields: { name: "Müşterinin adı", amount: "Tutar", job: "İş ya da ürün", sender: "İşletmenin adı" },
    defaults: { name: "Mehmet Bey", amount: "750 TL", job: "musluk tamiri", sender: "Usta Tesisat" },
    tones: { kind: "Kibar", short: "Kısa", formal: "Resmi" },
    toneLabel: "Mesajın tonu",
    copy: "Mesajı kopyala",
    copied: "Kopyalandı",
    open: "WhatsApp’ta aç",
    message: {
      kind: (v: Values) =>
        `Merhaba ${v.name}, ${v.job} için ${v.amount} ödemeniz görünüyor. Uygun olduğunuzda gönderebilir ya da elden verebilirsiniz. İyi günler dilerim.\n\n${v.sender}`,
      short: (v: Values) => `Merhaba ${v.name}, ${v.job} için ${v.amount} ödemeniz bekliyor. Teşekkürler. ${v.sender}`,
      formal: (v: Values) =>
        `Sayın ${v.name}, ${v.job} bedeli olan ${v.amount} tutarındaki ödemeniz kayıtlarımızda açık görünmektedir. Ödemenizi en kısa sürede yapmanızı rica ederiz. Ödediyseniz bu mesajı dikkate almayınız.\n\n${v.sender}`,
    },
  },
  en: {
    fields: { name: "Customer’s name", amount: "Amount", job: "Job or product", sender: "Your business" },
    defaults: { name: "Mike", amount: "$150", job: "the faucet repair", sender: "Ace Plumbing" },
    tones: { kind: "Friendly", short: "Short", formal: "Formal" },
    toneLabel: "Tone",
    copy: "Copy message",
    copied: "Copied",
    open: "Open in WhatsApp",
    message: {
      kind: (v: Values) =>
        `Hi ${v.name}, ${v.amount} for ${v.job} is still open. You can transfer it or pay in person whenever suits you. Thank you!\n\n${v.sender}`,
      short: (v: Values) => `Hi ${v.name}, a quick reminder: ${v.amount} for ${v.job} is still open. Thanks. ${v.sender}`,
      formal: (v: Values) =>
        `Dear ${v.name}, our records show an outstanding balance of ${v.amount} for ${v.job}. Please arrange payment at your earliest convenience. If you have already paid, please disregard this message.\n\n${v.sender}`,
    },
  },
};

export function DebtReminder({ locale }: { locale: "tr" | "en" }) {
  const text = copy[locale];
  const [values, setValues] = useState<Values>(text.defaults);
  const [tone, setTone] = useState<Tone>("kind");
  const [copied, setCopied] = useState(false);
  const message = text.message[tone](values);

  return (
    <div className={styles.panel}>
      <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
        {(Object.keys(text.fields) as (keyof Values)[]).map((key) => (
          <label key={key}>
            {text.fields[key]}
            <input
              value={values[key]}
              maxLength={60}
              autoComplete="off"
              onChange={(event) => {
                setValues({ ...values, [key]: event.target.value });
                setCopied(false);
              }}
            />
          </label>
        ))}
        <fieldset>
          <legend>{text.toneLabel}</legend>
          {(Object.keys(text.tones) as Tone[]).map((key) => (
            <label key={key} className={styles.chip}>
              <input
                type="radio"
                name="tone"
                checked={tone === key}
                onChange={() => {
                  setTone(key);
                  setCopied(false);
                }}
              />
              {text.tones[key]}
            </label>
          ))}
        </fieldset>
      </form>
      <div className={styles.result}>
        <p className={styles.bubble}>{message}</p>
        <div className={styles.actions}>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(message);
              setCopied(true);
            }}
          >
            <span aria-live="polite">{copied ? text.copied : text.copy}</span>
          </button>
          <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
            {text.open}
          </a>
        </div>
      </div>
    </div>
  );
}
