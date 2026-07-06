import React, { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

export const NetworkWidget: React.FC = () => {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Initial check from Rust command
    const checkRustConn = async () => {
      try {
        const res = await invoke<string>("get_system_status");
        const status = JSON.parse(res);
        setOnline(status.online);
      } catch (e) {
        console.warn("Failed to check network connection via Rust", e);
      }
    };
    checkRustConn();

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.05)] shadow-sm">
      {online ? (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-green-400">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.284 16.284A3 3 0 0012 21a3 3 0 003.716-4.716M12 14.5a.75.75 0 110-1.5.75.75 0 010 1.5z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.284 12.284a5.5 5.5 0 013.432 0M6.284 8.284a11 11 0 0111.432 0" />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-red-400">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      )}
      <div className="flex flex-col text-left">
        <span className="text-xs font-semibold text-[var(--text-primary)]">{online ? "Online" : "Offline"}</span>
        <span className="text-[9px] text-[var(--text-secondary)] uppercase tracking-wider">Network</span>
      </div>
    </div>
  );
};
