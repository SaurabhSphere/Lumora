import React from "react";

interface DateDisplayProps {
  day: string;
  month: string;
  date: string;
}

export const DateDisplay: React.FC<DateDisplayProps> = ({ day, month, date }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center mt-4 sm:mt-6 transition-all duration-300">
      <span className="text-xl sm:text-2xl font-semibold tracking-wider text-[var(--text-primary)] shadow-[var(--glow-effect)]">
        {day}
      </span>
      <span className="text-sm sm:text-base font-light tracking-widest text-[var(--text-secondary)] uppercase mt-1">
        {month} {date}
      </span>
    </div>
  );
};
