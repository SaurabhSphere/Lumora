import React, { useState, useEffect } from "react";
import { THEMES } from "../themes";
import { useTheme } from "../hooks/useTheme";
import { getSetting, setSetting, getDb } from "../utils/db";
import { verifyPassword, hashPassword } from "../utils/authService";
import { PinInput } from "../components/Auth/PinInput";
import { PasswordInput } from "../components/Auth/PasswordInput";

interface SettingsProps {
  displayName: string;
  onChangeName: (name: string) => void;
  onClose: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ 
  displayName, 
  onChangeName, 
  onClose 
}) => {
  const { theme, setTheme } = useTheme();
  
  // Verification State
  const [isVerified, setIsVerified] = useState(false);
  const [authMode, setAuthMode] = useState<"pin" | "password">("pin");
  const [savedHash, setSavedHash] = useState("");
  const [credLength, setCredLength] = useState(6);
  const [dbLoading, setDbLoading] = useState(true);

  // Settings State
  const [showSeconds, setShowSeconds] = useState(true);
  const [timeFormat, setTimeFormat] = useState("12");
  const [clockSize, setClockSize] = useState("auto");

  // Change Credentials State
  const [showChangeCreds, setShowChangeCreds] = useState(false);
  const [newAuthMode, setNewAuthMode] = useState<"pin" | "password">("pin");
  const [newCred, setNewCred] = useState("");
  const [confirmNewCred, setConfirmNewCred] = useState("");
  const [credsError, setCredsError] = useState("");
  const [credsSuccess, setCredsSuccess] = useState(false);

  // Load Settings and Auth Data
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const db = await getDb();
        const users = await db.select<{ auth_mode: string; password_hash: string }[]>(
          "SELECT auth_mode, password_hash FROM user LIMIT 1"
        );

        if (users.length > 0) {
          setAuthMode(users[0].auth_mode as "pin" | "password");
          setSavedHash(users[0].password_hash);
        }

        const secVal = await getSetting("show_seconds", "true");
        setShowSeconds(secVal === "true");

        const fmtVal = await getSetting("time_format", "12");
        setTimeFormat(fmtVal);

        const szVal = await getSetting("clock_size", "auto");
        setClockSize(szVal);

        const lenVal = await getSetting("pin_length", "6");
        setCredLength(parseInt(lenVal, 10) || 6);

        setDbLoading(false);
      } catch (err) {
        console.error("Failed to load settings data", err);
        setDbLoading(false);
      }
    };
    loadSettings();
  }, []);

  const handleVerify = async (input: string): Promise<boolean> => {
    try {
      const isValid = await verifyPassword(input, savedHash);
      if (isValid) {
        setIsVerified(true);
      }
      return isValid;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const handleToggleSeconds = async (checked: boolean) => {
    setShowSeconds(checked);
    await setSetting("show_seconds", checked ? "true" : "false");
  };

  const handleChangeTimeFormat = async (format: string) => {
    setTimeFormat(format);
    await setSetting("time_format", format);
  };

  const handleChangeClockSize = async (size: string) => {
    setClockSize(size);
    await setSetting("clock_size", size);
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredsError("");
    setCredsSuccess(false);

    if (newCred.length < 4 || newCred.length > 12) {
      setCredsError(`${newAuthMode === "pin" ? "PIN" : "Password"} must be between 4 and 12 characters.`);
      return;
    }

    if (newCred !== confirmNewCred) {
      setCredsError("Credentials do not match.");
      return;
    }

    try {
      const db = await getDb();
      const newHash = await hashPassword(newCred);

      // Update user table
      await db.execute(
        "UPDATE user SET password_hash = ?, auth_mode = ? WHERE id = 1",
        [newHash, newAuthMode]
      );

      // Update length setting
      await db.execute(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
        ["pin_length", newCred.length.toString()]
      );

      setSavedHash(newHash);
      setAuthMode(newAuthMode);
      setCredLength(newCred.length);
      setCredsSuccess(true);
      setNewCred("");
      setConfirmNewCred("");
      
      setTimeout(() => {
        setShowChangeCreds(false);
        setCredsSuccess(false);
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setCredsError(`Failed to update credentials: ${err.message || err}`);
    }
  };

  if (dbLoading) {
    return (
      <div className="w-full h-full min-h-screen bg-[#0c0f1d] flex items-center justify-center text-white">
        <p className="text-sm text-gray-400">Loading configuration...</p>
      </div>
    );
  }

  // Render Verification Overlay if not verified
  if (!isVerified) {
    return (
      <div className="w-full h-full min-h-screen bg-[#0c0f1d] text-white flex flex-col items-center justify-center p-6 select-none animate-fade-in">
        <div className="w-full max-w-sm glass p-8 rounded-2xl flex flex-col items-center gap-6 text-center">
          <div className="space-y-1">
            <h2 className="text-xl font-bold">Settings Verification</h2>
            <p className="text-xs text-gray-400">Enter your credentials to unlock configuration options.</p>
          </div>

          {authMode === "pin" ? (
            <PinInput
              pinLength={credLength}
              onVerify={handleVerify}
              onSuccess={() => setIsVerified(true)}
              onForgotPassword={() => {}}
            />
          ) : (
            <PasswordInput
              passwordLength={credLength}
              onVerify={handleVerify}
              onSuccess={() => setIsVerified(true)}
              onForgotPassword={() => {}}
            />
          )}

          <button
            onClick={onClose}
            className="text-xs text-gray-500 hover:text-white transition-colors cursor-pointer mt-2"
          >
            Cancel & Exit
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 select-none animate-fade-in">
      <div className="w-full max-w-lg glass p-8 rounded-2xl flex flex-col gap-6 overflow-y-auto max-h-[85vh] scrollbar-thin">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-[var(--divider)] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">Settings</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Customize your lock screen behavior</p>
          </div>
          <button 
            onClick={onClose}
            className="text-xs uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

        {showChangeCreds ? (
          /* Change Credentials Screen */
          <form onSubmit={handleUpdateCredentials} className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] uppercase tracking-wider">
              Change Security Credentials
            </h3>
            
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setNewAuthMode("pin");
                  setNewCred("");
                  setConfirmNewCred("");
                }}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  newAuthMode === "pin"
                    ? "border-[var(--accent)] bg-[var(--accent)]/5 text-[var(--text-primary)]"
                    : "border-[var(--divider)] text-[var(--text-secondary)]"
                }`}
              >
                Numeric PIN
              </button>
              <button
                type="button"
                onClick={() => {
                  setNewAuthMode("password");
                  setNewCred("");
                  setConfirmNewCred("");
                }}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  newAuthMode === "password"
                    ? "border-[var(--accent)] bg-[var(--accent)]/5 text-[var(--text-primary)]"
                    : "border-[var(--divider)] text-[var(--text-secondary)]"
                }`}
              >
                Secure Password
              </button>
            </div>

            <div className="flex flex-col gap-1.5 mt-2">
              <label className="text-xs text-[var(--text-secondary)]">
                New {newAuthMode === "pin" ? "PIN (4-12 digits)" : "Password (4-12 characters)"}
              </label>
              <input
                type="password"
                maxLength={12}
                value={newCred}
                onChange={(e) => setNewCred(newAuthMode === "pin" ? e.target.value.replace(/\D/g, "") : e.target.value)}
                placeholder="••••"
                className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--divider)] rounded-xl py-2.5 px-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-[var(--text-secondary)]">Confirm New {newAuthMode === "pin" ? "PIN" : "Password"}</label>
              <input
                type="password"
                maxLength={12}
                value={confirmNewCred}
                onChange={(e) => setConfirmNewCred(newAuthMode === "pin" ? e.target.value.replace(/\D/g, "") : e.target.value)}
                placeholder="••••"
                className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--divider)] rounded-xl py-2.5 px-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            {credsError && (
              <p className="text-xs text-red-400 font-semibold">{credsError}</p>
            )}
            {credsSuccess && (
              <p className="text-xs text-green-400 font-semibold">Security credentials updated successfully!</p>
            )}

            <div className="flex gap-2 justify-end mt-2">
              <button
                type="button"
                onClick={() => setShowChangeCreds(false)}
                className="border border-[var(--divider)] text-[var(--text-primary)] text-xs uppercase tracking-widest font-semibold py-2.5 px-4 rounded-xl hover:bg-white/5 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                className="bg-[var(--accent)] text-[var(--bg)] text-xs uppercase tracking-widest font-semibold py-2.5 px-6 rounded-xl hover:opacity-90 transition-opacity"
              >
                Update
              </button>
            </div>
          </form>
        ) : (
          /* Main Settings Controls */
          <>
            {/* Profile Settings */}
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)] uppercase tracking-wider">
                Profile Settings
              </h3>
              <div className="flex flex-col gap-2">
                <label className="text-xs text-[var(--text-secondary)]">Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => onChangeName(e.target.value)}
                  className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--divider)] rounded-xl py-2.5 px-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-all"
                />
              </div>
            </div>

            {/* Appearance Settings */}
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)] uppercase tracking-wider">
                Appearance
              </h3>
              <div className="flex flex-col gap-2">
                <label className="text-xs text-[var(--text-secondary)] font-medium">Theme</label>
                <div className="grid grid-cols-3 gap-2">
                  {Object.values(THEMES).map((t) => (
                    <button
                      key={t.name}
                      onClick={() => setTheme(t.name)}
                      className={`text-center text-xs py-2 px-1 rounded-lg border transition-all cursor-pointer ${
                        theme === t.name
                          ? "border-[var(--accent)] bg-[rgba(255,255,255,0.05)] font-semibold"
                          : "border-[var(--divider)] hover:border-[rgba(255,255,255,0.15)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {t.displayName}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Clock Options */}
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)] uppercase tracking-wider">
                Clock & Time Settings
              </h3>
              
              {/* Sizing dropdown */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Digit Size</label>
                <div className="grid grid-cols-4 gap-2">
                  {["auto", "small", "medium", "large"].map((sz) => (
                    <button
                      key={sz}
                      onClick={() => handleChangeClockSize(sz)}
                      className={`text-center capitalize text-xs py-2 rounded-lg border transition-all cursor-pointer ${
                        clockSize === sz
                          ? "border-[var(--accent)] bg-[rgba(255,255,255,0.05)] font-semibold"
                          : "border-[var(--divider)] text-[var(--text-secondary)] hover:text-white"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Format */}
              <div className="flex flex-col gap-1.5 mt-1">
                <label className="text-xs text-[var(--text-secondary)]">Time Format</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleChangeTimeFormat("12")}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-all ${
                      timeFormat === "12"
                        ? "border-[var(--accent)] bg-[rgba(255,255,255,0.05)]"
                        : "border-[var(--divider)] text-[var(--text-secondary)]"
                    }`}
                  >
                    12-Hour (AM/PM)
                  </button>
                  <button
                    onClick={() => handleChangeTimeFormat("24")}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-all ${
                      timeFormat === "24"
                        ? "border-[var(--accent)] bg-[rgba(255,255,255,0.05)]"
                        : "border-[var(--divider)] text-[var(--text-secondary)]"
                    }`}
                  >
                    24-Hour
                  </button>
                </div>
              </div>

              {/* Show Seconds */}
              <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-medium bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-3 px-4 cursor-pointer select-none mt-1">
                <span>Show Seconds</span>
                <input
                  type="checkbox"
                  checked={showSeconds}
                  onChange={(e) => handleToggleSeconds(e.target.checked)}
                  className="w-4 h-4 cursor-pointer accent-[var(--accent)]"
                />
              </label>
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center pt-3 border-t border-[var(--divider)] mt-2">
              <button
                onClick={() => setShowChangeCreds(true)}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
              >
                Change Lock Credentials
              </button>
              
              <button
                onClick={onClose}
                className="bg-[var(--accent)] text-[var(--bg)] text-xs uppercase tracking-widest font-semibold py-2.5 px-6 rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
              >
                Save & Exit
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
