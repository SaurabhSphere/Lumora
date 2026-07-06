import React, { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface WindowsHelloPromptProps {
  onSuccess: () => void;
}

export const WindowsHelloPrompt: React.FC<WindowsHelloPromptProps> = ({ onSuccess }) => {
  const [available, setAvailable] = useState(false);
  const [checking, setChecking] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    // Check if biometric is supported/configured
    const checkBiometrics = async () => {
      try {
        // We will call the Rust biometric check command
        // If it throws an error or returns false, it means unavailable.
        // We trigger mock verification/checking for non-windows platforms.
        await invoke<boolean>("verify_biometric");
        setAvailable(true);
      } catch (e) {
        setAvailable(false);
      } finally {
        setChecking(false);
      }
    };
    checkBiometrics();
  }, []);

  const handleVerify = async () => {
    setErrorMsg("");
    try {
      const verified = await invoke<boolean>("verify_biometric");
      if (verified) {
        onSuccess();
      } else {
        setErrorMsg("Verification failed.");
      }
    } catch (e: any) {
      setErrorMsg(e.toString() || "Biometric verification failed.");
    }
  };

  if (checking) return null;
  if (!available) return null;

  return (
    <div className="flex flex-col items-center justify-center gap-3.5 mt-2.5 pt-3.5 border-t border-[rgba(255,255,255,0.06)] w-full">
      <button
        type="button"
        onClick={handleVerify}
        className="flex items-center justify-center gap-2.5 w-full bg-[rgba(255,255,255,0.04)] hover:bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.08)] text-xs uppercase tracking-widest font-semibold py-2.5 px-4 rounded-xl text-[var(--text-primary)] transition-all cursor-pointer select-none active:scale-95"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-[var(--text-secondary)]">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
        </svg>
        <span>Unlock with Windows Hello</span>
      </button>
      {errorMsg && (
        <span className="text-[10px] text-red-400 font-medium">{errorMsg}</span>
      )}
    </div>
  );
};
