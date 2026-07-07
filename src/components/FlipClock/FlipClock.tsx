import React from "react";
import { FlipCard } from "./FlipCard";

interface FlipClockProps {
  hours: string;   // e.g. "11"
  minutes: string; // e.g. "47"
  seconds?: string; // e.g. "30"
  period?: string; // e.g. "AM" or "PM" or ""
  showSeconds?: boolean;
}

export const FlipClock: React.FC<FlipClockProps> = ({ 
  hours, 
  minutes, 
  seconds = "00", 
  period = "",
  showSeconds = false 
}) => {
  const h1 = hours.charAt(0);
  const h2 = hours.charAt(1);
  const m1 = minutes.charAt(0);
  const m2 = minutes.charAt(1);
  const s1 = seconds.charAt(0);
  const s2 = seconds.charAt(1);

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4 md:gap-6">
      {/* Hours Group */}
      <div className="flex gap-1.5 sm:gap-3">
        <FlipCard digit={h1} small={showSeconds} indicator={period} />
        <FlipCard digit={h2} small={showSeconds} />
      </div>

      {/* Colon Divider 1 */}
      <div className={`flex flex-col gap-4 sm:gap-6 items-center justify-center px-1 sm:px-2 ${showSeconds ? "h-[130px] sm:h-[80px]" : "h-[200px] sm:h-[120px]"}`}>
        <div className="w-3 h-3 sm:w-2 sm:h-2 rounded-full bg-[var(--text-primary)] shadow-[var(--glow-effect)] animate-pulse-slow"></div>
        <div className="w-3 h-3 sm:w-2 sm:h-2 rounded-full bg-[var(--text-primary)] shadow-[var(--glow-effect)] animate-pulse-slow"></div>
      </div>

      {/* Minutes Group */}
      <div className="flex gap-1.5 sm:gap-3">
        <FlipCard digit={m1} small={showSeconds} />
        <FlipCard digit={m2} small={showSeconds} />
      </div>

      {/* Seconds Group */}
      {showSeconds && (
        <>
          {/* Colon Divider 2 */}
          <div className="flex flex-col gap-4 sm:gap-6 items-center justify-center px-1 sm:px-2 h-[130px] sm:h-[80px]">
            <div className="w-3 h-3 sm:w-2 sm:h-2 rounded-full bg-[var(--text-primary)] shadow-[var(--glow-effect)] animate-pulse-slow"></div>
            <div className="w-3 h-3 sm:w-2 sm:h-2 rounded-full bg-[var(--text-primary)] shadow-[var(--glow-effect)] animate-pulse-slow"></div>
          </div>

          <div className="flex gap-1.5 sm:gap-3">
            <FlipCard digit={s1} small={true} />
            <FlipCard digit={s2} small={true} animate={false} />
          </div>
        </>
      )}
    </div>
  );
};
