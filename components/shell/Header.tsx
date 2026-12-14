import { Menu } from "@headlessui/react";
import {
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  CheckIcon,
  EllipsisHorizontalIcon,
  LanguageIcon,
  LinkIcon,
} from "@heroicons/react/20/solid";
import Link from "next/link";
import { useRouter } from "next/router";
import { ChangeEvent, ComponentType, SVGProps, useRef, useState } from "react";
import { Lang, useI18n } from "lib/i18n";
import Tooltip from "../Tooltip";
import { usePlanner } from "../planner/PlannerProvider";

const LANGS: Lang[] = ["vi", "en"];

const toolClass =
  "inline-flex h-9 items-center gap-1.5 border border-enamel-soft px-3 text-sm font-medium text-white transition-colors hover:border-enamel-frost hover:bg-enamel-deep disabled:cursor-not-allowed disabled:opacity-50";

// The favicon: a calendar page whose class blocks make a smiling face.
// On the indigo header it gets a white rim so it doesn't melt into the bar.
export const LogoMark = ({
  onDark = false,
  className = "",
}: {
  onDark?: boolean;
  className?: string;
}) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <rect
      x="4"
      y="9"
      width="56"
      height="51"
      rx="11"
      fill="#2E3192"
      stroke={onDark ? "#ffffff" : "none"}
      strokeWidth="3"
    />
    <rect x="10" y="21" width="44" height="33" rx="6" fill="#ffffff" />
    {[17, 40].map((x) => (
      <rect
        key={x}
        x={x}
        y="3"
        width="7"
        height="13"
        rx="3.5"
        fill="#29ABE2"
        stroke="#2E3192"
        strokeWidth="2"
      />
    ))}
    <rect x="17" y="26" width="10" height="9" rx="2" fill="#29ABE2" />
    <rect x="37" y="26" width="10" height="9" rx="2" fill="#29ABE2" />
    <path
      d="M20 41.5 Q32 52 44 41.5"
      fill="none"
      stroke="#2E3192"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
  </svg>
);

export const Wordmark = ({
  onDark = false,
  className = "",
}: {
  onDark?: boolean;
  className?: string;
}) => (
  <span
    className={`inline-flex items-center gap-2 font-cond text-[1.75rem] font-bold leading-none tracking-[0.01em] ${className}`}
  >
    <LogoMark onDark={onDark} className="h-8 w-8 shrink-0" />
    <span>
      IU<span className="text-signal">Haha</span>
    </span>
  </span>
);

interface Action {
  label: string;
  tip: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  onClick: () => void;
  disabled?: boolean;
}

const Header = () => {
  const { t, lang, setLang } = useI18n();
  const router = useRouter();
  const { coursesMap, requestImport, exportWorkspace, copyShareLink } =
    usePlanner();
  const fileInput = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);
  const isPlanner = router.pathname == "/";

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (file) requestImport(file);
    event.currentTarget.value = "";
  };

  const actions: Action[] = isPlanner
    ? [
        {
          label: t("nav.import"),
          tip: t("tip.import"),
          Icon: ArrowUpTrayIcon,
          onClick: () => fileInput.current?.click(),
        },
        {
          label: t("nav.save"),
          tip: t("tip.save"),
          Icon: ArrowDownTrayIcon,
          onClick: exportWorkspace,
          disabled: !coursesMap.size,
        },
        {
          label: copied ? t("nav.copied") : t("nav.share"),
          tip: t("tip.share"),
          Icon: copied ? CheckIcon : LinkIcon,
          disabled: !coursesMap.size,
          onClick: async () => {
            if (await copyShareLink()) {
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }
          },
        },
      ]
    : [];

  const navLink = (href: string, label: string) => {
    const isActive = router.pathname == href;
    return (
      <Link href={href}>
        <a
          aria-current={isActive ? "page" : undefined}
          className={`flex h-14 items-center whitespace-nowrap border-b-2 text-sm font-medium transition-colors ${
            isActive
              ? "border-signal text-white"
              : "border-transparent text-enamel-frost hover:text-white"
          }`}
        >
          {label}
        </a>
      </Link>
    );
  };

  return (
    <header className="print-hide z-30 bg-enamel text-white sm:sticky sm:top-0">
      <div className="mx-auto flex min-h-[56px] max-w-[1600px] items-center gap-x-4 px-4 sm:gap-x-8 sm:px-7">
        <Link href="/">
          <a aria-label="IUHaha" className="py-3">
            <Wordmark onDark />
          </a>
        </Link>
        <nav className="flex gap-4 sm:gap-6" aria-label="IUHaha">
          {navLink("/", t("nav.planner"))}
          {navLink("/docs", t("nav.docs"))}
        </nav>

        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={onFile}
        />

        {/* Laptop: every action in the bar. */}
        <div className="ml-auto hidden items-center gap-2 py-2 sm:flex">
          {actions.map(({ label, tip, Icon, onClick, disabled }) => (
            <Tooltip key={tip} text={tip}>
              <button
                type="button"
                className={toolClass}
                onClick={onClick}
                disabled={disabled}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span aria-live="polite">{label}</span>
              </button>
            </Tooltip>
          ))}
          <Tooltip text={t("tip.language")} align="end" className="ml-1">
            <div
              role="group"
              aria-label={t("nav.language")}
              className="flex h-9 border border-enamel-soft"
            >
              {LANGS.map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={lang == code}
                  onClick={() => setLang(code)}
                  className={`w-10 font-cond text-sm font-bold uppercase tracking-board transition-colors ${
                    lang == code
                      ? "bg-white text-enamel"
                      : "text-enamel-frost hover:text-white"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </Tooltip>
        </div>

        {/* Phone: one row, the rest behind a menu. */}
        <Menu as="div" className="relative ml-auto sm:hidden">
          <Menu.Button
            className="flex h-9 w-9 items-center justify-center border border-enamel-soft"
            aria-label={t("nav.more")}
          >
            <EllipsisHorizontalIcon className="h-5 w-5" aria-hidden="true" />
          </Menu.Button>
          <Menu.Items className="absolute right-0 z-40 mt-1 w-56 border border-enamel-soft bg-enamel-deep py-1 text-sm focus:outline-none">
            {actions.map(({ label, Icon, onClick, disabled }) => (
              <Menu.Item key={label} disabled={disabled}>
                {({ active }) => (
                  <button
                    type="button"
                    onClick={onClick}
                    disabled={disabled}
                    className={`flex w-full items-center gap-2 px-3 py-2.5 text-left disabled:opacity-50 ${
                      active ? "bg-enamel-soft" : ""
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </button>
                )}
              </Menu.Item>
            ))}
            <Menu.Item>
              {({ active }) => (
                <button
                  type="button"
                  onClick={() => setLang(lang == "vi" ? "en" : "vi")}
                  className={`flex w-full items-center gap-2 px-3 py-2.5 text-left ${
                    active ? "bg-enamel-soft" : ""
                  } ${actions.length ? "border-t border-enamel-line" : ""}`}
                >
                  <LanguageIcon className="h-4 w-4" aria-hidden="true" />
                  {lang == "vi" ? "English" : "Tiếng Việt"}
                </button>
              )}
            </Menu.Item>
          </Menu.Items>
        </Menu>
      </div>
    </header>
  );
};

export default Header;
