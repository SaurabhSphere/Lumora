import React, { useState, useEffect, useRef } from "react";
import { getLockoutState, recordFailedAttempt, resetLockout } from "../../utils/lockout";

interface PinInputProps {
  pinLength?: number;
  onVerify: (pin: string) => Promise<boolean>;
  onSuccess: () => void;
  onForgotPassword: () => void;
}

export const PinInput: React.FC<PinInputProps> = ({
  pinLength = 4,
  onVerify,
  onSuccess,
  onForgotPassword
}) => {
  const [pin, setPin] = useState("");
  const [isShaking, setIsShaking] = useState(false);
  const [isError, setIsError] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);

  // Load persistent lockout cooldown on mount
  useEffect(() => {
    const checkLockout = async () => {
      const state = await getLockoutState();
      const remaining = Math.max(0, Math.ceil((state.lockoutUntil - Date.now()) / 1000));
      if (remaining > 0) {
        setCooldown(remaining);
      }
    };
    checkLockout();
  }, []);

  // Focus lock for physical keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabled || cooldown > 0) return;

      if (e.key >= "0" && e.key <= "9") {
        if (pin.length < pinLength) {
          setPin((prev) => prev + e.key);
        }
      } else if (e.key === "Backspace") {
        setPin((prev) => prev.slice(0, -1));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pin, pinLength, disabled, cooldown]);

  // Lockout cooldown countdown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  // Auto verify when correct digits count entered
  useEffect(() => {
    if (pin.length === pinLength) {
      const verify = async () => {
        setDisabled(true);
        const isValid = await onVerify(pin);
        
        if (isValid) {
          await resetLockout();
          onSuccess();
        } else {
          // Play shake error animation
          setIsError(true);
          setIsShaking(true);
          
          const nextState = await recordFailedAttempt();
          const remaining = Math.max(0, Math.ceil((nextState.lockoutUntil - Date.now()) / 1000));
          if (remaining > 0) {
            setCooldown(remaining);
          }

          setTimeout(() => {
            setPin("");
            setIsShaking(false);
            setIsError(false);
            setDisabled(false);
          }, 450);
        }
      };
      
      verify();
    }
  }, [pin, pinLength, onVerify, onSuccess]);

  const handleKeypadPress = (digit: string) => {
    if (disabled || cooldown > 0 || pin.length >= pinLength) return;
    setPin((prev) => prev + digit);
  };

  const handleBackspace = () => {
    if (disabled || cooldown > 0) return;
    setPin((prev) => prev.slice(0, -1));
  };

  return (
    <div className="flex flex-col items-center justify-center gap-6" ref={containerRef}>
      
      {/* Lockout Screen */}
      {cooldown > 0 ? (
        <div className="text-center py-4">
          <p className="text-red-400 text-sm font-semibold tracking-wider uppercase mb-1">
            Too many failed attempts
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            Try again in <span className="font-bold text-[var(--text-primary)]">{cooldown}s</span>
          </p>
        </div>
      ) : (
        <>
          {/* PIN circles */}
          <div className={`flex gap-4 justify-center items-center h-8 ${isShaking ? "animate-shake" : ""}`}>
            {Array.from({ length: pinLength }).map((_, i) => (
              <div
                key={i}
                className={`w-3.5 h-3.5 rounded-full border transition-all duration-150 ${
                  i < pin.length
                    ? isError 
                      ? "bg-red-500 border-red-500 scale-110" 
                      : "bg-[var(--accent)] border-[var(--accent)] scale-110 shadow-[0_0_8px_var(--accent)]"
                    : "border-[var(--text-secondary)] bg-transparent"
                }`}
              />
            ))}
          </div>

          {/* Virtual numeric keypad */}
          <div className="grid grid-cols-3 gap-3 w-60 mt-2">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => (
              <button
                key={n}
                onClick={() => handleKeypadPress(n)}
                className="w-16 h-16 rounded-full border border-[rgba(255,255,255,0.06)] hover:border-[rgba(255,255,255,0.15)] bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.08)] flex items-center justify-center font-medium text-lg text-[var(--text-primary)] transition-all cursor-pointer select-none active:scale-95"
              >
                {n}
              </button>
            ))}
            
            {/* Backspace */}
            <button
              onClick={handleBackspace}
              className="w-16 h-16 rounded-full flex items-center justify-center font-medium text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer select-none active:scale-95"
              aria-label="Backspace"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75L14.25 12m0 0l2.25 2.25M14.25 12l2.25-2.25M14.25 12L12 14.25m-2.58 4.92l-6.375-6.375a1.125 1.125 0 010-1.59L9.42 4.83c.211-.211.498-.33.796-.33H19.5a2.25 2.25 0 012.25 2.25v10.5a2.25 2.25 0 01-2.25 2.25h-9.284c-.298 0-.585-.119-.796-.33z" />
              </svg>
            </button>

            {/* Zero */}
            <button
              onClick={() => handleKeypadPress("0")}
              className="w-16 h-16 rounded-full border border-[rgba(255,255,255,0.06)] hover:border-[rgba(255,255,255,0.15)] bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.08)] flex items-center justify-center font-medium text-lg text-[var(--text-primary)] transition-all cursor-pointer select-none active:scale-95"
            >
              0
            </button>

            {/* Forgot */}
            <button
              onClick={onForgotPassword}
              className="w-16 h-16 rounded-full flex items-center justify-center font-medium text-[10px] uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer select-none active:scale-95 text-center leading-tight"
            >
              Forgot
            </button>
          </div>
        </>
      )}
    </div>
  );
};
