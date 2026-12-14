import { useI18n } from "lib/i18n";
import { Wordmark } from "./Header";

const links = [
  { key: "footer.source", href: "https://github.com/TuFarm/IUGenRemake" },
  { key: "footer.original", href: "https://github.com/Khoa-bit/IUGen2" },
  {
    key: "footer.conduct",
    href: "https://github.com/TuFarm/IUGenRemake/blob/main/CODE_OF_CONDUCT.md",
  },
  {
    key: "footer.license",
    href: "https://github.com/TuFarm/IUGenRemake/blob/main/LICENSE",
  },
] as const;

const Footer = () => {
  const { t } = useI18n();
  return (
    <footer className="print-hide border-t border-hairline-strong bg-paper-raised">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-4 py-8 text-sm text-ink-soft sm:px-7 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xl space-y-1.5">
          <Wordmark className="text-enamel [&>span>span]:text-signal-deep" />
          <p>{t("footer.credit")}</p>
          <p>{t("footer.remake")}</p>
          <p className="text-ink-faint">{t("footer.disclaimer")}</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-8 gap-y-2">
          {links.map(({ key, href }) => (
            <li key={key}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-enamel underline decoration-hairline-strong hover:decoration-enamel"
              >
                {t(key)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
};

export default Footer;
