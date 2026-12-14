import { forwardRef, ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ExclamationTriangleIcon } from "@heroicons/react/20/solid";
import { toBoardBlocks } from "lib/board";
import { findCampusMoves } from "lib/campus";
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

// Periods held only in some weeks of a class are hatched over its colour.
export const PARTIAL_HATCH =
  "repeating-linear-gradient(135deg, rgba(255,255,255,0.65) 0 4px, transparent 4px 9px)";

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

// The chosen timetable on a light blue board: periods run down, days across,
// each class a block in its course colour showing name, room and lecturer.
const TimetableBoard = forwardRef<HTMLDivElement, TimetableBoardProps>(
  ({ completeSchedule, heading, isFull = false }, ref) => {
    const { t, dayName } = useI18n();
    const periods = getPeriodsToDisplay(completeSchedule);
    const blocks = toBoardBlocks(completeSchedule);
    const campusMoves = findCampusMoves(completeSchedule);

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
      <div ref={ref} className="print-board bg-board p-3 text-ink sm:p-4">
        {heading}
        <div className="mt-3">
          <div
            ref={gridRef}
            role="table"
            aria-label={t("board.title")}
            className="grid border-l border-t border-board-line"
            style={{
              gridTemplateColumns: `${
                showCodes ? "2rem" : "2.6rem"
              } repeat(7, minmax(0, 1fr))`,
              gridTemplateRows: `1.75rem repeat(${periods}, minmax(2.1rem, auto))`,
            }}
          >
            <div
              role="columnheader"
              className="border-b border-r border-board-line"
              aria-label={t("board.period")}
            />
            {WEEK.map((weekDate) => (
              <div
                key={weekDate}
                role="columnheader"
                className="flex items-center border-b border-r border-board-line px-1.5 font-cond text-xs font-bold uppercase tracking-board text-board-head"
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
                  className={`tabular flex flex-col items-end justify-start border-r border-board-line pr-1 pt-0.5 font-cond leading-none ${
                    isBreakAfter(period) ? "border-b-2" : "border-b"
                  }`}
                  style={{ gridColumn: 1, gridRow: period + 1 }}
                >
                  <span className="text-sm font-bold text-board-head">
                    {period}
                  </span>
                  <span className="mt-0.5 text-[0.65rem] text-board-muted">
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
                  className={`border-r border-board-line ${
                    isBreakAfter(period) ? "border-b-2" : "border-b"
                  }`}
                  style={{ gridColumn: (index % 7) + 2, gridRow: period + 1 }}
                />
              );
            })}

            {blocks.flatMap((block) => {
              const {
                key,
                classObject,
                color,
                weekDate,
                location,
                lecturer,
                segments,
                sessions,
                dateRange,
                lane,
                lanes,
              } = block;
              // Every session of a merged block, one per line, on hover.
              const detail =
                sessions.length > 1
                  ? [
                      classObject.courseName,
                      ...sessions.map(
                        (session) =>
                          `${dayName(weekDate)}, ${t("board.periodRange", {
                            start: session.start,
                            end: session.end,
                          })}${
                            session.dateRange ? `: ${session.dateRange}` : ""
                          }${session.location ? ` · ${session.location}` : ""}`
                      ),
                    ].join("\n")
                  : undefined;

              // Arrivals from another campus with no time to get there.
              const arrivals = campusMoves.filter(
                ({ to }) =>
                  to.classObject == classObject &&
                  block.start <= to.start &&
                  to.start <= block.end
              );

              return segments.map((segment, index) => {
                const isFirst = index == 0;
                const isLast = index == segments.length - 1;
                const onlyDates =
                  segment.dateRange &&
                  t("board.onlyDates", { dates: segment.dateRange });
                const moves = arrivals.filter(
                  ({ to }) =>
                    segment.start <= to.start && to.start <= segment.end
                );
                const moveText = moves
                  .map(({ from, breakMinutes }) =>
                    t("campus.badge", {
                      room: from.location,
                      campus: t(`campus.${from.campus}`),
                      minutes: breakMinutes,
                    })
                  )
                  .join("\n");
                return (
                  <div
                    key={`${key}-${index}`}
                    role="cell"
                    title={detail}
                    aria-label={
                      segment.isMain
                        ? undefined
                        : `${classObject.courseName}, ${t("board.periodRange", {
                            start: segment.start,
                            end: segment.end,
                          })}${onlyDates ? `, ${onlyDates}` : ""}`
                    }
                    className={`${
                      isFull ? "" : "flip-in "
                    }relative flex flex-col gap-0.5 overflow-hidden text-ink ${
                      showCodes ? "px-0.5" : "px-1.5"
                    } ${isFirst ? "pt-1" : "pt-0.5"} ${
                      isLast ? "pb-1" : "pb-0.5"
                    }`}
                    style={{
                      backgroundColor: color,
                      backgroundImage: segment.isMain
                        ? undefined
                        : PARTIAL_HATCH,
                      gridColumn: (SERIAL_DATE.get(weekDate) ?? 0) + 2,
                      gridRow: `${segment.start + 1} / span ${
                        segment.end - segment.start + 1
                      }`,
                      marginTop: isFirst ? 1 : 0,
                      marginBottom: isLast ? 1 : 0,
                      ...(lanes > 1
                        ? {
                            justifySelf: "start",
                            width: `calc(100% / ${lanes} - 2px)`,
                            marginLeft: `calc(100% / ${lanes} * ${lane} + 1px)`,
                          }
                        : { marginLeft: 1, marginRight: 1 }),
                    }}
                  >
                    {moveText && (
                      <span
                        title={moveText}
                        className="absolute right-0.5 top-0.5 bg-white/90 p-px text-soldout"
                      >
                        <ExclamationTriangleIcon
                          className="h-3.5 w-3.5"
                          aria-label={moveText}
                        />
                      </span>
                    )}
                    {!segment.isMain ? (
                      !showCodes &&
                      onlyDates && (
                        <span className="tabular text-[0.68rem] font-bold leading-tight">
                          {onlyDates}
                        </span>
                      )
                    ) : (
                      <>
                        {showCodes ? (
                          <span className="text-[0.66rem] font-bold leading-tight">
                            {classObject.courseID}
                          </span>
                        ) : (
                          // IU course names are English: hyphenate them as English.
                          <span
                            lang="en"
                            className="overflow-hidden text-[0.8rem] font-bold leading-[1.15] [-webkit-box-orient:vertical] [-webkit-line-clamp:3] [display:-webkit-box] [hyphens:auto]"
                          >
                            {classObject.courseName}
                          </span>
                        )}
                        {!showCodes && location && (
                          <span className="text-[0.72rem] font-semibold leading-tight">
                            {location}
                          </span>
                        )}
                        {!showCodes && lecturer && (
                          <span className="text-[0.72rem] leading-tight">
                            {lecturer}
                          </span>
                        )}
                        {!showCodes && dateRange && (
                          <span className="tabular text-[0.68rem] leading-tight">
                            {dateRange}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                );
              });
            })}
          </div>
        </div>
      </div>
    );
  }
);
TimetableBoard.displayName = "TimetableBoard";

export default TimetableBoard;
