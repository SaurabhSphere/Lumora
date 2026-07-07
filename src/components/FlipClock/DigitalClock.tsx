import React from "react";

interface DigitalClockProps {
  hours: string;
  minutes: string;
  seconds?: string;
  period?: string;
  showSeconds?: boolean;
}

export const DigitalClock: React.FC<DigitalClockProps> = ({
  hours,
  minutes,
  seconds = "00",
  period = "",
  showSeconds = false,
}) => {
  return (
    <div className="flex flex-col items-center justify-center font-[var(--font-clock)] tracking-wider select-none">
      <div className="flex items-baseline gap-1.5 sm:gap-3">
        <div className="text-7xl sm:text-8xl md:text-9xl font-black text-[var(--text-primary)] drop-shadow-[var(--glow-effect)]">
          {hours}:{minutes}
        </div>
        {showSeconds && (
          <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-[var(--text-secondary)] align-baseline ml-1 sm:ml-2">
            :{seconds}
          </div>
        )}
        {period && (
          <div className="text-lg sm:text-xl font-bold uppercase tracking-widest text-[var(--text-secondary)] ml-2 align-baseline">
            {period}
          </div>
        )}
      </div>
    </div>
  );
};
