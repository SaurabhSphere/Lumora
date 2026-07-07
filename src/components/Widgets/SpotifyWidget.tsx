import React, { useState, useEffect } from "react";

export const SpotifyWidget: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackProgress, setTrackProgress] = useState(38); // percentage
  const [trackName, setTrackName] = useState("Midnight City");
  const [artistName, setArtistName] = useState("M83");

  useEffect(() => {
    let timer: number | undefined;
    if (isPlaying) {
      timer = window.setInterval(() => {
        setTrackProgress((p) => (p >= 100 ? 0 : p + 1));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying]);

  const handleNext = () => {
    setTrackName("Starboy");
    setArtistName("The Weeknd");
    setTrackProgress(0);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setTrackName("Intro");
    setArtistName("The xx");
    setTrackProgress(0);
    setIsPlaying(true);
  };

  return (
    <div className="glass p-4 rounded-xl flex items-center gap-3.5 w-60 select-none">
      {/* Album Art Mock */}
      <div className="relative w-12 h-12 rounded-lg bg-gradient-to-br from-[#1db954] to-emerald-900 flex items-center justify-center shadow-md">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-white/90">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 0v15m0-15l-10.5 3m10.5-3V8.25m-10.5 3v15M9 12l10.5-3m-10.5 6L19.5 12" />
        </svg>
      </div>

      {/* Info & Controls */}
      <div className="flex-1 flex flex-col min-w-0">
        <span className="text-[9px] uppercase tracking-widest font-bold text-[#1db954]">
          Now Playing
        </span>
        <span className="text-xs font-bold text-[var(--text-primary)] truncate mt-0.5">
          {trackName}
        </span>
        <span className="text-[10px] text-[var(--text-secondary)] truncate">
          {artistName}
        </span>

        {/* Progress Bar */}
        <div className="w-full bg-[rgba(255,255,255,0.06)] rounded-full h-1 mt-2 overflow-hidden">
          <div
            className="bg-[#1db954] h-1 rounded-full transition-all duration-300"
            style={{ width: `${trackProgress}%` }}
          />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 mt-2.5">
          <button onClick={handlePrev} className="text-[var(--text-secondary)] hover:text-white transition-colors cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 16.811c0 .857-.912 1.396-1.667.977l-5.242-2.913a1.124 1.124 0 0 1 0-1.954l5.242-2.913A1.124 1.124 0 0 1 21 11.015v5.796ZM9 16.811c0 .857-.912 1.396-1.667.977L2.091 14.875a1.124 1.124 0 0 1 0-1.954l5.242-2.913A1.124 1.124 0 0 1 9 11.015v5.796Z" />
            </svg>
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-1 rounded-full bg-white/5 border border-[var(--divider)] text-[var(--text-primary)] hover:bg-[#1db954] hover:text-black transition-colors cursor-pointer"
          >
            {isPlaying ? (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
              </svg>
            )}
          </button>

          <button onClick={handleNext} className="text-[var(--text-secondary)] hover:text-white transition-colors cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8.25V18a2.25 2.25 0 0 0 2.25 2.25h13.5A2.25 2.25 0 0 0 21 18V8.25m-18 0V6a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 6v2.25m-18 0h18M5.25 9.75h13.5m-13.5 3h13.5m-13.5 3h13.5" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
