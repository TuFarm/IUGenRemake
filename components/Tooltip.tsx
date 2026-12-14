import {
  cloneElement,
  PointerEvent,
  ReactElement,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

const SIDE = {
  top: "bottom-full mb-2",
  bottom: "top-full mt-2",
};

const ALIGN = {
  start: "left-0",
  center: "left-1/2 -translate-x-1/2",
  end: "right-0",
};

const SHOW_DELAY = 250;

// A short hint shown on mouse hover and keyboard focus. Touch taps are
// ignored so a tap still just presses the control.
const Tooltip = ({
  text,
  side = "bottom",
  align = "center",
  className = "",
  children,
}: {
  text: string;
  side?: keyof typeof SIDE;
  align?: keyof typeof ALIGN;
  className?: string;
  children: ReactElement;
}) => {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const timer = useRef<number>();

  const open = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setIsOpen(true), SHOW_DELAY);
  };
  const close = () => {
    window.clearTimeout(timer.current);
    setIsOpen(false);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key == "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <span
      className={`relative inline-flex ${className}`}
      onPointerEnter={(event: PointerEvent) => {
        if (event.pointerType == "mouse") open();
      }}
      onPointerLeave={close}
      onFocus={open}
      onBlur={close}
      onPointerDown={close}
    >
      {cloneElement(children, { "aria-describedby": id })}
      <span
        id={id}
        role="tooltip"
        className={`print-hide pointer-events-none absolute z-50 w-max max-w-[16rem] whitespace-normal bg-ink px-2.5 py-1.5 text-left text-xs font-medium normal-case leading-snug tracking-normal text-white shadow-lg transition-opacity duration-150 ${
          SIDE[side]
        } ${ALIGN[align]} ${isOpen ? "opacity-100" : "invisible opacity-0"}`}
      >
        {text}
      </span>
    </span>
  );
};

export default Tooltip;
