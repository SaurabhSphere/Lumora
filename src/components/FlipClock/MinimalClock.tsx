import React from "react";

interface MinimalClockProps {
  hours: string;
  minutes: string;
  seconds?: string;
  period?: string;
  showSeconds?: boolean;
}

export const MinimalClock: React.FC<MinimalClockProps> = ({
  hours,
  minutes,
  seconds = "00",
  period = "",
  showSeconds = false,
}) => {
  return (
    <div className="flex flex-col items-center justify-center font-[var(--font-sans)] select-none">
      <div className="text-6xl sm:text-7xl md:text-8xl font-light tracking-widest text-[var(--text-primary)]">
        <span>{hours}</span>
        <span className="opacity-40 px-2">:</span>
        <span>{minutes}</span>
        {showSeconds && (
          <>
            <span className="opacity-40 px-2">:</span>
            <span className="text-4xl sm:text-5xl font-extralight text-[var(--text-secondary)]">{seconds}</span>
          </>
        )}
      </div>
      {period && (
        <div className="text-xs uppercase tracking-[0.3em] text-[var(--text-secondary)] mt-2 font-medium">
          {period}
        </div>
      )}
    </div>
  );
};
