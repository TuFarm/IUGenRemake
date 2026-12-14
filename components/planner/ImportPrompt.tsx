import { useEffect, useRef } from "react";
import { useI18n } from "lib/i18n";
import { usePlanner } from "./PlannerProvider";

// Inline choice shown when a .json file is imported over existing classes.
const ImportPrompt = () => {
  const { t } = useI18n();
  const { pendingImport, confirmImport, cancelImport } = usePlanner();
  const firstButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (pendingImport) firstButton.current?.focus();
  }, [pendingImport]);

  if (!pendingImport) return null;

  let classes = 0;
  pendingImport.workspace.coursesMap.forEach(
    (courseObject) => (classes += courseObject.classesMap.size)
  );

  return (
    <section
      aria-labelledby="import-title"
      className="print-hide flip-in border border-enamel bg-white p-4"
      onKeyDown={(event) => event.key == "Escape" && cancelImport()}
    >
      <h2 id="import-title" className="font-semibold text-enamel">
        {t("import.title", { file: pendingImport.fileName })}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">
        {t("import.body", {
          courses: pendingImport.workspace.coursesMap.size,
          classes,
        })}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          ref={firstButton}
          type="button"
          onClick={() => confirmImport("merge")}
          className="bg-enamel px-4 py-2 text-sm font-semibold text-white hover:bg-enamel-deep"
        >
          {t("import.merge")}
        </button>
        <button
          type="button"
          onClick={() => confirmImport("replace")}
          className="border border-enamel px-4 py-2 text-sm font-semibold text-enamel hover:bg-paper"
        >
          {t("import.replace")}
        </button>
        <button
          type="button"
          onClick={cancelImport}
          className="px-3 py-2 text-sm font-medium text-ink-soft hover:text-ink"
        >
          {t("import.cancel")}
        </button>
      </div>
    </section>
  );
};

export default ImportPrompt;
