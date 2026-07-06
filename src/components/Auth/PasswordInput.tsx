import React, { useState, useEffect } from "react";
import { getLockoutState, recordFailedAttempt, resetLockout } from "../../utils/lockout";

interface PasswordInputProps {
  passwordLength?: number;
  onVerify: (password: string) => Promise<boolean>;
  onSuccess: () => void;
  onForgotPassword: () => void;
}

export const PasswordInput: React.FC<PasswordInputProps> = ({
  passwordLength = 6,
  onVerify,
  onSuccess,
  onForgotPassword
}) => {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [isError, setIsError] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [cooldown, setCooldown] = useState(0);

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

  // Lockout countdown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  // Auto verify when password reaches configured length
  useEffect(() => {
    if (password.length === passwordLength && !disabled && cooldown === 0) {
      const verify = async () => {
        setDisabled(true);
        const isValid = await onVerify(password);

        if (isValid) {
          await resetLockout();
          onSuccess();
        } else {
          setIsError(true);
          setIsShaking(true);
          
          const nextState = await recordFailedAttempt();
          const remaining = Math.max(0, Math.ceil((nextState.lockoutUntil - Date.now()) / 1000));
          if (remaining > 0) {
            setCooldown(remaining);
          }

          setTimeout(() => {
            setPassword("");
            setIsShaking(false);
            setIsError(false);
            setDisabled(false);
          }, 450);
        }
      };
      verify();
    }
  }, [password, passwordLength, onVerify, onSuccess, disabled, cooldown]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 w-full max-w-xs">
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
        <div className={`w-full flex flex-col gap-3 ${isShaking ? "animate-shake" : ""}`}>
          <div className="relative flex items-center">
            <input
              type={showPassword ? "text" : "password"}
              maxLength={12}
              value={password}
              disabled={disabled}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password to unlock"
              className={`w-full bg-[rgba(255,255,255,0.03)] border rounded-xl py-3 pl-4 pr-12 text-sm text-center text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] transition-all ${
                isError ? "border-red-500" : "border-[var(--divider)] focus:border-[var(--accent)]"
              }`}
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <div className="text-center text-[10px] text-[var(--text-secondary)] mt-1">
            Auto-verifies on {passwordLength} characters
          </div>

          <button
            type="button"
            onClick={onForgotPassword}
            className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer mt-1 self-center"
          >
            Forgot Password?
          </button>
        </div>
      )}
    </div>
  );
};
