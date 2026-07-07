import React from "react";

interface HolographicClockProps {
  hours: string;
  minutes: string;
  seconds?: string;
  period?: string;
  showSeconds?: boolean;
}

export const HolographicClock: React.FC<HolographicClockProps> = ({
  hours,
  minutes,
  seconds = "00",
  period = "",
  showSeconds = false,
}) => {
  return (
    <div className="relative flex flex-col items-center justify-center font-[var(--font-cyber)] select-none py-6">
      {/* Holographic Projection Scanlines & Grids */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/5 to-transparent pointer-events-none -z-10 animate-pulse"></div>

      {/* Futuristic Circular HUD outline */}
      <div className="absolute w-64 h-64 sm:w-80 sm:h-80 border border-cyan-500/25 rounded-full flex items-center justify-center pointer-events-none -z-10 animate-[spin_40s_linear_infinite]">
        <div className="w-[90%] h-[90%] border border-dashed border-cyan-500/10 rounded-full"></div>
      </div>

      <div className="absolute w-72 h-72 sm:w-88 sm:h-88 border-t-2 border-b-2 border-cyan-500/30 rounded-full pointer-events-none -z-10 animate-[spin_20s_linear_infinite_reverse]"></div>

      {/* Main Holographic Clock Time Display */}
      <div className="flex flex-col items-center z-10">
        <div className="flex items-baseline gap-2 text-6xl sm:text-7xl md:text-8xl font-black text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.6)] tracking-wider">
          <span>{hours}</span>
          <span className="animate-pulse text-cyan-500/50">:</span>
          <span>{minutes}</span>
          
          {showSeconds && (
            <span className="text-2xl sm:text-3xl font-bold text-cyan-500/70 ml-2 drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]">
              :{seconds}
            </span>
          )}
        </div>

        {/* HUD Data overlays */}
        <div className="flex gap-4 mt-4 text-[9px] sm:text-[10px] tracking-[0.2em] font-mono text-cyan-500/80 uppercase">
          <span>SYS.SECURED // LMR.OS</span>
          {period && <span className="text-cyan-400 font-bold">{period}</span>}
        </div>
      </div>
    </div>
  );
};
