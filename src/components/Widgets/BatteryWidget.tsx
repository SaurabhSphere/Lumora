import React, { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface SystemStatus {
  battery_level: number;
  charging: boolean;
}

export const BatteryWidget: React.FC = () => {
  const [status, setStatus] = useState<SystemStatus | null>(null);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await invoke<string>("get_system_status");
        setStatus(JSON.parse(res));
      } catch (e) {
        console.warn("Failed to query battery status", e);
      }
    };
    fetchStatus();

    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!status) return null;

  return (
    <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.05)] shadow-sm">
      {status.charging ? (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-amber-400">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-green-400">
          <rect x="2" y="6" width="16" height="12" rx="2" />
          <path d="M20 10v4" strokeLinecap="round" />
          <rect x="5" y="9" width="10" height="6" rx="1" className="fill-current" />
        </svg>
      )}
      <div className="flex flex-col text-left">
        <span className="text-xs font-semibold text-[var(--text-primary)]">{status.battery_level}%</span>
        <span className="text-[9px] text-[var(--text-secondary)] uppercase tracking-wider">Battery</span>
      </div>
    </div>
  );
};
