import styles from "./app-page.module.css";

/** [yazı](adres) işaretlemesini destekler ve "Wi-Fi" sözcüğünü satır sonunda bölmez; gerisi düz yazıdır. */
export function RichText({ children }: { children: string }) {
  return children.split(/(\[[^\]]+\]\([^)]+\)|Wi-Fi[’'\p{L}]*)/gu).map((part, index) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link)
      return (
        <a href={link[2]} key={index}>
          {link[1]}
        </a>
      );
    return part.startsWith("Wi-Fi") ? (
      <span className={styles.nowrap} key={index}>
        {part}
      </span>
    ) : (
      part
    );
  });
}
