import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/20/solid";
import { memo, useEffect, useMemo, useState } from "react";
import { toBoardBlocks } from "lib/board";
import { findCampusMoves } from "lib/campus";
import { CoursesMap } from "lib/classInput";
import { useI18n } from "lib/i18n";
import {
  DISPLAY_PERIODS,
  mapToCompleteSchedule,
  MAX_CREDITS,
  Schedule,
  SERIAL_DATE,
} from "lib/schedule";
import Tooltip from "../Tooltip";
import { sameSchedule, usePlanner } from "./PlannerProvider";
import { getPeriodsToDisplay, PARTIAL_HATCH } from "./TimetableBoard";

const PER_PAGE = 24;

const MiniBoard = memo(function MiniBoard({
  coursesMap,
  schedule,
  number,
  isSelected,
  onSelect,
}: {
  coursesMap: CoursesMap;
  schedule: Schedule;
  number: number;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const { t } = useI18n();
  // Options come from a deferred copy, so a just-deleted class can be missing.
  let completeSchedule;
  try {
    completeSchedule = mapToCompleteSchedule(coursesMap, schedule);
  } catch {
    return null;
  }
  const periods = Math.max(
    DISPLAY_PERIODS,
    getPeriodsToDisplay(completeSchedule)
  );
  const hasCampusMove = findCampusMoves(completeSchedule).length > 0;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      aria-label={
        t("options.pick", { number }) +
        (hasCampusMove ? `. ${t("campus.optionBadge")}` : "")
      }
      className={`group relative -mb-px -mr-px block border border-hairline-strong bg-white p-1.5 text-left ${
        isSelected
          ? "-outline-offset-[3px] z-10 outline outline-[3px] outline-signal"
          : "hover:z-10 hover:border-enamel"
      }`}
    >
      <span
        className={`tabular font-cond text-sm font-bold leading-none ${
          isSelected ? "text-ink" : "text-enamel"
        }`}
      >
        #{String(number).padStart(2, "0")}
      </span>
      {hasCampusMove && (
        <span
          title={t("campus.optionBadge")}
          className="absolute right-1.5 top-1.5 text-soldout"
        >
          <ExclamationTriangleIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      )}
      <span
        className="relative mt-1 block h-16 bg-paper"
        style={{
          backgroundImage:
            "linear-gradient(90deg, #DCE0EF 1px, transparent 1px)",
          backgroundSize: "calc(100% / 7) 100%",
        }}
        aria-hidden="true"
      >
        {toBoardBlocks(completeSchedule).flatMap(
          ({ key, color, weekDate, segments, lane, lanes }) =>
            segments.map((segment, index) => (
              <span
                key={`${key}-${index}`}
                className="absolute"
                style={{
                  backgroundColor: color,
                  backgroundImage: segment.isMain ? undefined : PARTIAL_HATCH,
                  left: `calc(${
                    (SERIAL_DATE.get(weekDate) ?? 0) / 7
                  } * 100% + ${lane} * 100% / ${7 * lanes} + 1px)`,
                  width: `calc(100% / ${7 * lanes} - 2px)`,
                  top: `${((segment.start - 1) / periods) * 100}%`,
                  height: `${
                    ((segment.end - segment.start + 1) / periods) * 100
                  }%`,
                }}
              />
            ))
        )}
      </span>
    </button>
  );
});

const OptionsPanel = () => {
  const { t } = useI18n();
  const {
    coursesMap,
    schedules,
    hasAnyActive,
    isTruncated,
    isOverCredits,
    minCredits,
    settings,
    setSettings,
    selectedSchedule,
    selectSchedule,
  } = usePlanner();
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(schedules.length / PER_PAGE));

  useEffect(() => setPage(1), [schedules]);

  const pageSchedules = useMemo(
    () => schedules.slice((page - 1) * PER_PAGE, page * PER_PAGE),
    [schedules, page]
  );

  if (!coursesMap.size) return null;

  return (
    <section aria-labelledby="options-title" className="print-hide">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-hairline-strong pb-3">
        <h2
          id="options-title"
          className="tabular font-cond text-2xl font-bold leading-tight text-enamel"
          aria-live="polite"
        >
          {t(isTruncated ? "options.countTruncated" : "options.count", {
            count: schedules.length,
          })}
        </h2>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <Tooltip text={t("tip.noAdjacent")}>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 rounded-none border-enamel/60 text-enamel focus:ring-signal focus:ring-offset-0"
                checked={settings.noAdjacent}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    noAdjacent: event.currentTarget.checked,
                  })
                }
              />
              {t("options.noAdjacent")}
            </label>
          </Tooltip>
          <Tooltip text={t("tip.avoidCampusMove")}>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 rounded-none border-enamel/60 text-enamel focus:ring-signal focus:ring-offset-0"
                checked={settings.avoidCampusMove}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    avoidCampusMove: event.currentTarget.checked,
                  })
                }
              />
              {t("options.avoidCampusMove")}
            </label>
          </Tooltip>
          <Tooltip text={t("tip.minFreeDays")} align="end">
            <label className="inline-flex items-center gap-2">
              {t("options.minFreeDays")}
              <select
                value={settings.minFreeDays}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    minFreeDays: Number(event.currentTarget.value),
                  })
                }
                className="tabular rounded-none border-hairline-strong py-1 pl-2 pr-8 font-cond text-sm focus:border-enamel focus:ring-1 focus:ring-enamel"
              >
                {[0, 1, 2, 3, 4, 5, 6].map((days) => (
                  <option key={days} value={days}>
                    {days}
                  </option>
                ))}
              </select>
            </label>
          </Tooltip>
        </div>
      </div>

      {isOverCredits ? (
        <p
          role="alert"
          className="flex items-start gap-2 border border-soldout bg-soldout-wash px-4 py-4 text-sm text-ink"
        >
          <ExclamationTriangleIcon
            className="mt-0.5 h-4 w-4 shrink-0 text-soldout"
            aria-hidden="true"
          />
          <span>
            {t("options.overCredits", {
              credits: minCredits,
              max: MAX_CREDITS,
              over: minCredits - MAX_CREDITS,
            })}
          </span>
        </p>
      ) : schedules.length == 0 ? (
        <p className="border border-dashed border-hairline-strong bg-white px-4 py-6 text-sm text-ink-soft">
          {hasAnyActive ? t("options.none") : t("options.noneActive")}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] pb-px pr-px">
            {pageSchedules.map((schedule, index) => {
              const number = (page - 1) * PER_PAGE + index + 1;
              const isSelected = selectedSchedule
                ? sameSchedule(selectedSchedule, schedule)
                : number == 1;
              return (
                <MiniBoard
                  key={number}
                  coursesMap={coursesMap}
                  schedule={schedule}
                  number={number}
                  isSelected={isSelected}
                  onSelect={() => selectSchedule(schedule)}
                />
              );
            })}
          </div>
          {pages > 1 && (
            <nav
              aria-label={t("options.title")}
              className="tabular mt-3 flex items-center justify-end gap-2 font-cond text-sm"
            >
              <button
                type="button"
                aria-label={t("options.prev")}
                disabled={page == 1}
                onClick={() => setPage(page - 1)}
                className="border border-hairline-strong bg-white p-1.5 text-enamel hover:border-enamel disabled:opacity-40"
              >
                <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="min-w-[6.5rem] text-center text-ink-soft">
                {t("options.page", { page, pages })}
              </span>
              <button
                type="button"
                aria-label={t("options.next")}
                disabled={page == pages}
                onClick={() => setPage(page + 1)}
                className="border border-hairline-strong bg-white p-1.5 text-enamel hover:border-enamel disabled:opacity-40"
              >
                <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
};

export default OptionsPanel;
