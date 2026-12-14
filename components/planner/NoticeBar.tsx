import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
} from "@heroicons/react/20/solid";
import { useEffect } from "react";
import { translateMessage, useI18n } from "lib/i18n";
import { usePlanner } from "./PlannerProvider";

const NoticeBar = () => {
  const { t } = useI18n();
  const { notice, setNotice } = usePlanner();

  // Confirmations fade on their own; errors stay until dismissed.
  useEffect(() => {
    if (notice?.kind != "info") return;
    const timeout = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(timeout);
  }, [notice, setNotice]);

  if (!notice) return <div aria-live="polite" className="sr-only" />;

  const isError = notice.kind == "error";
  const Icon = isError ? ExclamationTriangleIcon : CheckCircleIcon;
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`print-hide flip-in flex items-start gap-3 border px-3 py-2.5 text-sm ${
        isError
          ? "border-ink bg-white font-medium text-ink"
          : "border-enamel/25 bg-white text-ink"
      }`}
    >
      <Icon
        className={`mt-0.5 h-4 w-4 shrink-0 ${
          isError ? "text-ink" : "text-enamel"
        }`}
        aria-hidden="true"
      />
      <p className="flex-1">
        {notice.messages
          .map((message) => translateMessage(t, message))
          .join(" ")}
      </p>
      <button
        type="button"
        onClick={() => setNotice(null)}
        aria-label={t("error.dismiss")}
        className="-m-1 p-1 text-ink-faint hover:text-ink"
      >
        <XMarkIcon className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
};

export default NoticeBar;
