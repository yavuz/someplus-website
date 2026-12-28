import styles from "./tools.module.css";

const steps = {
  tr: [
    ["Üretici adına bakın", "Listede ad yerine “Espressif” ya da “Tuya” gibi bir üretici görünebilir; bunlar çoğunlukla akıllı priz, ampul ve sensörlerdir."],
    ["Kapatıp yeniden tarayın", "Şüphelendiğiniz cihazı fişten çekin ve bir daha tarayın. Listeden düştüyse bulmuşsunuzdur; ona ad verin."],
    ["Hâlâ yabancıysa şifreyi değiştirin", "Modem ayarlarından yeni bir Wi-Fi şifresi belirleyin, güvenliği WPA2 ya da WPA3 yapın, WPS’i kapatın."],
    ["Misafir ağı açın", "Modeminiz destekliyorsa misafirleri ve akıllı ev ürünlerini ayrı ağa alın. Ana şifreniz elden ele dolaşmaz."],
  ],
  en: [
    ["Look at the maker’s name", "Instead of a friendly name you may see a chip maker such as “Espressif” or “Tuya”. Those are usually smart plugs, bulbs and sensors."],
    ["Switch it off and scan again", "Unplug the device you suspect and run another scan. If it’s gone from the list, you’ve found it, so give it a name."],
    ["Still unknown? Change the password", "Set a new Wi-Fi password in your router settings, use WPA2 or WPA3 security and turn WPS off."],
    ["Turn on a guest network", "If your router supports it, keep guests and smart home gear on their own network so your main password stays yours."],
  ],
};

export function StrangerGuide({ locale }: { locale: "tr" | "en" }) {
  return (
    <ol className={styles.guide}>
      {steps[locale].map(([title, body]) => (
        <li key={title}>
          <h3>{title}</h3>
          <p>{body}</p>
        </li>
      ))}
    </ol>
  );
}
