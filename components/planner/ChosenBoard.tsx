import {
  CalendarDaysIcon,
  CheckIcon,
  ExclamationTriangleIcon,
  FunnelIcon,
  PhotoIcon,
  PrinterIcon,
} from "@heroicons/react/20/solid";
import { useMemo, useRef, useState } from "react";
import { findCampusMoves } from "lib/campus";
import { datedFileName, downloadText, downloadUrl } from "lib/download";
import { Message, useI18n } from "lib/i18n";
import { scheduleToIcs } from "lib/ics";
import {
  CompleteSchedule,
  mapToCompleteSchedule,
  MAX_CREDITS,
} from "lib/schedule";
import { sameSchedule, usePlanner } from "./PlannerProvider";
import Tooltip from "../Tooltip";
import TimetableBoard from "./TimetableBoard";

const toolClass =
  "inline-flex items-center gap-1 border border-board-line bg-white px-2 py-1.5 text-xs font-semibold text-board-head transition-colors hover:border-board-head disabled:opacity-50";

function totalCredits(completeSchedule: CompleteSchedule) {
  return completeSchedule.reduce(
    (sum, { classObject }) => sum + (Number(classObject.credits) || 0),
    0
  );
}

const ChosenBoard = () => {
  const { t, dayName } = useI18n();
  const {
    coursesMap,
    schedules,
    selectedSchedule,
    selectSchedule,
    keepOnly,
    setNotice,
  } = usePlanner();
  const exportRef = useRef<HTMLDivElement>(null);
  const [isRendering, setIsRendering] = useState(false);

  const schedule = selectedSchedule ?? schedules[0] ?? null;
  const optionIndex = schedule
    ? schedules.findIndex((option) => sameSchedule(option, schedule))
    : -1;
  const completeSchedule = useMemo(() => {
    if (!schedule) return null;
    try {
      return mapToCompleteSchedule(coursesMap, schedule);
    } catch {
      return null;
    }
  }, [coursesMap, schedule]);

  if (!schedule || !completeSchedule) {
    return (
      <section
        aria-label={t("board.title")}
        className="bg-board p-5 text-board-muted"
      >
        <h2 className="text-xl font-extrabold text-board-head">
          {t("board.title")}
        </h2>
        <p className="mt-2 text-sm">{t("board.empty")}</p>
      </section>
    );
  }

  const campusMoves = findCampusMoves(completeSchedule);
  const isChosen = !!selectedSchedule;
  const credits = totalCredits(completeSchedule);

  // The image comes from an off-screen board at a fixed width, so it always
  // has course names and rooms, even when exported from a narrow screen.
  const exportPng = async () => {
    setIsRendering(true);
    try {
      const { toPng } = await import("html-to-image");
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await document.fonts?.ready;
      if (!exportRef.current) throw Error("Export board is not mounted");
      const dataUrl = await toPng(exportRef.current, {
        pixelRatio: 2,
        backgroundColor: "#E6F4FB",
        cacheBust: true,
      });
      downloadUrl(datedFileName("iuhaha-tkb", "png"), dataUrl);
    } catch {
      setNotice({ kind: "error", messages: [{ key: "error.png" }] });
    } finally {
      setIsRendering(false);
    }
  };

  const exportIcs = () => {
    const { ics, eventsCount, skippedCount } = scheduleToIcs(
      completeSchedule,
      (campus) => t(`campus.${campus}`)
    );
    if (!eventsCount) {
      setNotice({ kind: "error", messages: [{ key: "board.icsNone" }] });
      return;
    }
    downloadText(datedFileName("iuhaha-tkb", "ics"), ics, "text/calendar");
    const done: Message = {
      key: "board.icsDone",
      vars: { events: eventsCount },
    };
    setNotice({
      kind: "info",
      messages: skippedCount
        ? [done, { key: "board.icsSkipped", vars: { count: skippedCount } }]
        : [done],
    });
  };

  const heading = (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <h2 className="text-xl font-extrabold leading-tight text-board-head">
        {t("board.title")}
      </h2>
      <p className="tabular text-sm font-semibold text-board-muted">
        {optionIndex >= 0
          ? t("board.preview", { number: optionIndex + 1 })
          : t("board.notInOptions")}
        {credits > 0 && " · "}
        {credits > MAX_CREDITS ? (
          <span className="text-soldout">
            {t("board.overCredits", { credits, max: MAX_CREDITS })}
          </span>
        ) : (
          credits > 0 && t("board.credits", { credits })
        )}
      </p>
    </div>
  );

  return (
    <section aria-label={t("board.title")} className="bg-board">
      <div className="print-hide flex flex-wrap items-center gap-1 px-3 pt-3 sm:px-4 sm:pt-4">
        {isChosen ? (
          <Tooltip text={t("tip.release")} align="start">
            <button
              type="button"
              className="inline-flex items-center gap-1 border border-board-button bg-board-button px-2 py-1.5 text-xs font-bold text-white"
              onClick={() => selectSchedule(null)}
            >
              <CheckIcon className="h-4 w-4" aria-hidden="true" />
              {t("board.chosen")}
            </button>
          </Tooltip>
        ) : (
          <Tooltip text={t("tip.choose")} align="start">
            <button
              type="button"
              className="inline-flex items-center gap-1 border border-board-button bg-board-button px-2 py-1.5 text-xs font-bold text-white hover:bg-enamel-deep"
              onClick={() => selectSchedule(schedule)}
            >
              {t("board.choose")}
            </button>
          </Tooltip>
        )}
        <Tooltip text={t("tip.png")}>
          <button
            type="button"
            className={toolClass}
            onClick={exportPng}
            disabled={isRendering}
          >
            <PhotoIcon className="h-4 w-4" aria-hidden="true" />
            {t("board.png")}
          </button>
        </Tooltip>
        <Tooltip text={t("tip.ics")}>
          <button type="button" className={toolClass} onClick={exportIcs}>
            <CalendarDaysIcon className="h-4 w-4" aria-hidden="true" />
            {t("board.ics")}
          </button>
        </Tooltip>
        <Tooltip text={t("tip.print")}>
          <button
            type="button"
            className={toolClass}
            onClick={() => window.print()}
          >
            <PrinterIcon className="h-4 w-4" aria-hidden="true" />
            {t("board.print")}
          </button>
        </Tooltip>
        <Tooltip text={t("board.keepHint")} align="end">
          <button
            type="button"
            className={toolClass}
            onClick={() => keepOnly(schedule)}
          >
            <FunnelIcon className="h-4 w-4" aria-hidden="true" />
            {t("board.keep")}
          </button>
        </Tooltip>
      </div>
      {campusMoves.length > 0 && (
        <div
          role="note"
          className="print-hide mx-3 mt-3 flex items-start gap-2 border border-soldout bg-soldout-wash px-3 py-2 text-sm text-ink sm:mx-4"
        >
          <ExclamationTriangleIcon
            className="mt-0.5 h-4 w-4 shrink-0 text-soldout"
            aria-hidden="true"
          />
          <div>
            <p className="font-bold text-soldout">
              {t("campus.title", { count: campusMoves.length })}
            </p>
            <ul className="mt-1 space-y-0.5">
              {campusMoves.map(({ weekDate, from, to, breakMinutes }) => (
                <li
                  key={`${weekDate}-${from.classObject.id}-${from.end}-${to.classObject.id}-${to.start}`}
                >
                  {t("campus.move", {
                    // "Thứ Ba", but "CN" stays as is.
                    day:
                      weekDate == "Sun"
                        ? dayName(weekDate)
                        : t("campus.weekday", { day: dayName(weekDate) }),
                    end: from.end,
                    fromRoom: from.location,
                    fromCampus: t(`campus.${from.campus}`),
                    start: to.start,
                    toRoom: to.location,
                    toCampus: t(`campus.${to.campus}`),
                    minutes: breakMinutes,
                  })}
                </li>
              ))}
            </ul>
            <p className="mt-1 text-ink-soft">{t("campus.hint")}</p>
          </div>
        </div>
      )}
      <TimetableBoard completeSchedule={completeSchedule} heading={heading} />
      {isRendering && (
        <div
          aria-hidden="true"
          className="print-hide pointer-events-none fixed left-[-10000px] top-0 w-[640px]"
        >
          <TimetableBoard
            ref={exportRef}
            completeSchedule={completeSchedule}
            heading={heading}
            isFull
          />
        </div>
      )}
    </section>
  );
};

export default ChosenBoard;
