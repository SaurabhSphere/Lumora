import React from "react";

interface AnalogClockProps {
  hours: string;
  minutes: string;
  seconds?: string;
  showSeconds?: boolean;
}

export const AnalogClock: React.FC<AnalogClockProps> = ({
  hours,
  minutes,
  seconds = "00",
  showSeconds = false,
}) => {
  const hrs = parseInt(hours, 10) || 0;
  const mins = parseInt(minutes, 10) || 0;
  const secs = parseInt(seconds, 10) || 0;

  const hrRotation = (hrs % 12) * 30 + mins * 0.5;
  const minRotation = mins * 6;
  const secRotation = secs * 6;

  return (
    <div className="flex items-center justify-center select-none py-4">
      <div className="relative w-48 h-48 sm:w-60 sm:h-60 rounded-full border-4 border-[var(--text-primary)] bg-[rgba(255,255,255,0.02)] shadow-2xl backdrop-blur-sm flex items-center justify-center">
        {/* Clock center pin */}
        <div className="absolute w-3 h-3 rounded-full bg-[var(--accent)] z-20"></div>

        {/* 12, 3, 6, 9 hour ticks */}
        <div className="absolute top-2.5 font-sans text-sm sm:text-base font-bold text-[var(--text-secondary)]">12</div>
        <div className="absolute right-3.5 font-sans text-sm sm:text-base font-bold text-[var(--text-secondary)]">3</div>
        <div className="absolute bottom-2.5 font-sans text-sm sm:text-base font-bold text-[var(--text-secondary)]">6</div>
        <div className="absolute left-3.5 font-sans text-sm sm:text-base font-bold text-[var(--text-secondary)]">9</div>

        {/* Hour Hand */}
        <div
          className="absolute origin-bottom w-1.5 h-12 sm:h-16 rounded-full bg-[var(--text-primary)] z-10 bottom-[50%]"
          style={{
            transform: `rotate(${hrRotation}deg)`,
            transition: "transform 0.5s cubic-bezier(0.4, 2.08, 0.55, 0.44)",
          }}
        />

        {/* Minute Hand */}
        <div
          className="absolute origin-bottom w-1 h-16 sm:h-22 rounded-full bg-[var(--text-secondary)] z-10 bottom-[50%]"
          style={{
            transform: `rotate(${minRotation}deg)`,
            transition: "transform 0.5s cubic-bezier(0.4, 2.08, 0.55, 0.44)",
          }}
        />

        {/* Second Hand */}
        {showSeconds && (
          <div
            className="absolute origin-bottom w-0.5 h-18 sm:h-24 bg-[var(--accent)] z-10 bottom-[50%]"
            style={{
              transform: `rotate(${secRotation}deg)`,
              // Instant tick-by-tick move
              transition: "transform 0.1s ease-out",
            }}
          />
        )}
      </div>
    </div>
  );
};
