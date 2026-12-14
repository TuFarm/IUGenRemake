import { forwardRef, ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { getClassGroup } from "lib/courseAndClassUtils";
import { useI18n } from "lib/i18n";
import { formatMinutes, getPeriodStart } from "lib/periods";
import {
  CompleteSchedule,
  DISPLAY_PERIODS,
  SERIAL_DATE,
  WeekDate,
} from "lib/schedule";

const WEEK: WeekDate[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// IU breaks fall after periods 3, 6 and 9.
const isBreakAfter = (period: number) =>
  period == 3 || period == 6 || period == 9;

// Below this board width a course name no longer fits a day column.
const COMPACT_WIDTH = 460;

export function getPeriodsToDisplay(completeSchedule: CompleteSchedule) {
  return Math.max(
    DISPLAY_PERIODS,
    ...completeSchedule.flatMap(({ classObject }) =>
      classObject.startPeriod.map(
        (start, index) => start - 1 + classObject.periodsCount[index]
      )
    )
  );
}

interface TimetableBoardProps {
  completeSchedule: CompleteSchedule;
  heading: ReactNode;
  // Always show names and rooms, e.g. for the exported image.
  isFull?: boolean;
}

// The chosen timetable as an enamel station board: periods run down like
// departure times, days across, each class a flat block in its course colour.
const TimetableBoard = forwardRef<HTMLDivElement, TimetableBoardProps>(
  ({ completeSchedule, heading, isFull = false }, ref) => {
    const { t, dayName } = useI18n();
    const periods = getPeriodsToDisplay(completeSchedule);

    // Narrow boards (phones, the 1280px layout) show course codes, not names.
    const gridRef = useRef<HTMLDivElement>(null);
    const [isCompact, setIsCompact] = useState(false);
    useEffect(() => {
      const grid = gridRef.current;
      if (!grid || typeof ResizeObserver == "undefined") return;
      const observer = new ResizeObserver(([entry]) =>
        setIsCompact(entry.contentRect.width < COMPACT_WIDTH)
      );
      observer.observe(grid);
      return () => observer.disconnect();
    }, []);

    // Paper is wide enough for names, whatever the screen width.
    const [isPrinting, setIsPrinting] = useState(false);
    useEffect(() => {
      const before = () => flushSync(() => setIsPrinting(true));
      const after = () => setIsPrinting(false);
      window.addEventListener("beforeprint", before);
      window.addEventListener("afterprint", after);
      return () => {
        window.removeEventListener("beforeprint", before);
        window.removeEventListener("afterprint", after);
      };
    }, []);
    const showCodes = isCompact && !isFull && !isPrinting;

    return (
      <div
        ref={ref}
        className="print-board bg-enamel p-3 text-white sm:p-4"
        // Enamel sign keyline, inset from the plate edge.
        style={{
          boxShadow: "inset 0 0 0 5px #0A3A82, inset 0 0 0 6px #3E64A6",
        }}
      >
        {heading}
        <div className="mt-3">
          <div
            ref={gridRef}
            role="table"
            aria-label={t("board.title")}
            className="grid border-l border-t border-enamel-line"
            style={{
              gridTemplateColumns: `${
                showCodes ? "2rem" : "2.6rem"
              } repeat(7, minmax(0, 1fr))`,
              gridTemplateRows: `1.75rem repeat(${periods}, minmax(2.1rem, auto))`,
            }}
          >
            <div
              role="columnheader"
              className="border-b border-r border-enamel-line"
              aria-label={t("board.period")}
            />
            {WEEK.map((weekDate) => (
              <div
                key={weekDate}
                role="columnheader"
                className="flex items-center border-b border-r border-enamel-line px-1.5 font-cond text-xs font-bold uppercase tracking-board text-signal"
              >
                {dayName(weekDate, true)}
              </div>
            ))}

            {Array.from({ length: periods }, (_, index) => {
              const period = index + 1;
              return (
                <div
                  key={`p${period}`}
                  role="rowheader"
                  className={`tabular flex flex-col items-end justify-start border-r border-enamel-line pr-1 pt-0.5 font-cond leading-none ${
                    isBreakAfter(period) ? "border-b-2" : "border-b"
                  }`}
                  style={{ gridColumn: 1, gridRow: period + 1 }}
                >
                  <span className="text-sm font-semibold text-white">
                    {period}
                  </span>
                  <span className="mt-0.5 text-[0.65rem] text-enamel-muted">
                    {formatMinutes(getPeriodStart(period))}
                  </span>
                </div>
              );
            })}

            {Array.from({ length: periods * 7 }, (_, index) => {
              const period = Math.floor(index / 7) + 1;
              return (
                <div
                  key={`c${index}`}
                  aria-hidden="true"
                  className={`border-r border-enamel-line ${
                    isBreakAfter(period) ? "border-b-2" : "border-b"
                  }`}
                  style={{ gridColumn: (index % 7) + 2, gridRow: period + 1 }}
                />
              );
            })}

            {completeSchedule.flatMap(({ classObject, color }) =>
              classObject.date.map((weekDate, index) => {
                const start = classObject.startPeriod[index];
                const lecturer = classObject.lecturer[index];
                return (
                  <div
                    key={`${classObject.id}-${index}`}
                    role="cell"
                    className={`${
                      isFull ? "" : "flip-in "
                    }m-px flex flex-col gap-0.5 overflow-hidden py-1 text-ink ${
                      showCodes ? "px-0.5" : "px-1.5"
                    }`}
                    style={{
                      background: color,
                      gridColumn: (SERIAL_DATE.get(weekDate) ?? 0) + 2,
                      gridRow: `${start + 1} / span ${
                        classObject.periodsCount[index]
                      }`,
                    }}
                  >
                    {showCodes ? (
                      <span className="font-cond text-[0.66rem] font-bold leading-tight">
                        {classObject.courseID}
                      </span>
                    ) : (
                      // IU course names are English: hyphenate them as English.
                      <span
                        lang="en"
                        className="overflow-hidden font-cond text-[0.8rem] font-semibold leading-[1.1] [-webkit-box-orient:vertical] [-webkit-line-clamp:3] [display:-webkit-box] [hyphens:auto]"
                      >
                        {classObject.courseName}
                      </span>
                    )}
                    <span
                      className="tabular font-cond text-[0.7rem] font-semibold leading-tight"
                      title={t("board.group", {
                        group: getClassGroup(classObject),
                      })}
                    >
                      {getClassGroup(classObject)}
                      {!showCodes && ` · ${classObject.location[index]}`}
                    </span>
                    {!showCodes && lecturer && lecturer != "-" && (
                      <span className="font-cond text-[0.7rem] leading-tight">
                        {lecturer}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  }
);
TimetableBoard.displayName = "TimetableBoard";

export default TimetableBoard;
