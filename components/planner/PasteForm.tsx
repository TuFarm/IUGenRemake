import { ClipboardDocumentIcon } from "@heroicons/react/20/solid";
import { ClipboardEvent, FormEvent, KeyboardEvent, useState } from "react";
import { useI18n } from "lib/i18n";
import Tooltip from "../Tooltip";
import { usePlanner } from "./PlannerProvider";

const PasteForm = () => {
  const { t } = useI18n();
  const { addInput } = usePlanner();
  const [text, setText] = useState("");

  const submit = (value: string) => {
    if (addInput(value)) setText("");
    else setText(value); // keep the text so it can be fixed and retried
  };

  // A paste into the empty field is added straight away.
  const onPaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    if (text.trim()) return;
    const pasted = event.clipboardData.getData("text/plain");
    if (!pasted.trim()) return;
    event.preventDefault();
    submit(pasted);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key == "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      submit(text);
    }
  };

  return (
    <form
      className="print-hide"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        submit(text);
      }}
    >
      <label
        htmlFor="edusoft-input"
        className="mb-2 block font-cond text-[0.95rem] font-semibold uppercase tracking-label text-ink-soft"
      >
        {t("paste.label")}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
        <textarea
          id="edusoft-input"
          rows={2}
          value={text}
          spellCheck={false}
          placeholder={t("paste.placeholder")}
          onChange={(event) => setText(event.currentTarget.value)}
          onPaste={onPaste}
          onKeyDown={onKeyDown}
          aria-describedby="edusoft-hint"
          className="min-h-[3.25rem] flex-1 resize-y rounded-none border-hairline-strong bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-enamel focus:ring-1 focus:ring-enamel"
        />
        <Tooltip text={t("tip.pasteSubmit")} align="end">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 bg-enamel px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-enamel-deep"
          >
            <ClipboardDocumentIcon className="h-4 w-4" aria-hidden="true" />
            {t("paste.submit")}
          </button>
        </Tooltip>
      </div>
      <p id="edusoft-hint" className="mt-2 text-xs text-ink-faint">
        {t("paste.hint")}
      </p>
    </form>
  );
};

export default PasteForm;
