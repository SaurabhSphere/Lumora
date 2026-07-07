import React, { useState, useEffect } from "react";

export const PomodoroWidget: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState(1500); // 25 mins in seconds
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<"work" | "break">("work");

  useEffect(() => {
    let interval: number | undefined;

    if (isActive && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      // Phase completion alert
      try {
        const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2568/2568-84.wav"); // Bell sound
        audio.volume = 0.3;
        audio.play().catch(() => {});
      } catch (e) {}

      if (phase === "work") {
        setPhase("break");
        setTimeLeft(300); // 5 mins break
      } else {
        setPhase("work");
        setTimeLeft(1500); // 25 mins work
      }
      setIsActive(false);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft, phase]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setPhase("work");
    setTimeLeft(1500);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="glass p-4 rounded-xl flex items-center justify-between gap-4 w-52 select-none">
      <div className="flex flex-col">
        <span className="text-[9px] uppercase tracking-widest font-bold text-[var(--text-secondary)]">
          Pomodoro ({phase})
        </span>
        <span className="text-xl font-black text-[var(--text-primary)] font-mono tracking-wider mt-0.5">
          {formatTime(timeLeft)}
        </span>
      </div>

      <div className="flex gap-1">
        <button
          onClick={toggleTimer}
          className="p-2 rounded-lg bg-[rgba(255,255,255,0.05)] border border-[var(--divider)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--accent)] hover:text-[var(--bg)] transition-colors cursor-pointer"
        >
          {isActive ? (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
            </svg>
          )}
        </button>

        <button
          onClick={resetTimer}
          className="p-2 rounded-lg bg-[rgba(255,255,255,0.05)] border border-[var(--divider)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[rgba(255,255,255,0.1)] transition-colors cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
        </button>
      </div>
    </div>
  );
};
