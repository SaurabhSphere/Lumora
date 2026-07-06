import React, { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface TrackData {
  title: string;
  artist: string;
}

export const MusicWidget: React.FC = () => {
  const [track, setTrack] = useState<TrackData | null>(null);

  useEffect(() => {
    const fetchTrack = async () => {
      try {
        const res = await invoke<string>("get_current_media");
        setTrack(JSON.parse(res));
      } catch (e) {
        console.warn("Failed to fetch current media status", e);
      }
    };
    fetchTrack();

    const interval = setInterval(fetchTrack, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!track || !track.title || track.title === "No track playing") return null;

  return (
    <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.05)] shadow-sm max-w-[180px]">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[var(--text-secondary)] flex-shrink-0">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 0v11.25m0-11.25L9 9.75M9 9.75v11.25m0-11.25L21 6.75M9 21a3 3 0 11-6 0 3 3 0 016 0zm12-3.75a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      <div className="flex flex-col text-left overflow-hidden">
        <span className="text-xs font-semibold text-[var(--text-primary)] truncate">{track.title}</span>
        <span className="text-[9px] text-[var(--text-secondary)] uppercase tracking-wider truncate">{track.artist || "Music Player"}</span>
      </div>
    </div>
  );
};
