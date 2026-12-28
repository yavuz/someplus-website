export type Payment = { from: number; to: number; cents: number };

/** "1.250,50", "1250,50" ve "1250.5" yazımlarını kuruşa çevirir. */
export function toCents(value: string) {
  let text = value.replace(/[^\d.,]/g, "");
  if (text.includes(",")) text = text.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(text)) text = text.replace(/\./g, "");
  const number = Number(text);
  return Number.isFinite(number) ? Math.round(number * 100) : 0;
}

/** Toplamı eşit böler ve en büyük borçluyu en büyük alacaklıyla eşleyerek ödeme listesini çıkarır. */
export function settle(paid: number[]): Payment[] {
  const total = paid.reduce((sum, value) => sum + value, 0);
  const share = Math.floor(total / paid.length);
  const extra = total - share * paid.length;
  // Bölünmeyen kuruşlar baştaki kişilere birer birer yazılır; bakiyelerin toplamı hep sıfırdır.
  const balances = paid.map((value, index) => value - share - (index < extra ? 1 : 0));
  const payments: Payment[] = [];

  for (;;) {
    const from = balances.indexOf(Math.min(...balances));
    const to = balances.indexOf(Math.max(...balances));
    const cents = Math.min(-balances[from], balances[to]);
    if (cents <= 0) return payments;
    balances[from] += cents;
    balances[to] -= cents;
    payments.push({ from, to, cents });
  }
}
