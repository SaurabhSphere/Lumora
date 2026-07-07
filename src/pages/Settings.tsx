import React, { useState, useEffect } from "react";
import { THEMES } from "../themes";
import { useTheme } from "../hooks/useTheme";
import { getSetting, setSetting, getDb } from "../utils/db";
import { verifyPassword, hashPassword } from "../utils/authService";
import { PinInput } from "../components/Auth/PinInput";
import { PasswordInput } from "../components/Auth/PasswordInput";
import { invoke } from "@tauri-apps/api/core";
import { WebviewWindow } from "@tauri-apps/api/webviewWindow";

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
  
  // Db and Verification State
  const [authMode, setAuthMode] = useState<"pin" | "password">("pin");
  const [savedHash, setSavedHash] = useState("");
  const [credLength, setCredLength] = useState(6);
  const [dbLoading, setDbLoading] = useState(true);

  // Active Tab State
  const [activeTab, setActiveTab] = useState<"profile" | "themes" | "clock" | "widgets" | "launcher">("profile");

  // Settings State
  const [showSeconds, setShowSeconds] = useState(true);
  const [timeFormat, setTimeFormat] = useState("12");
  const [clockSize, setClockSize] = useState("auto");
  const [clockStyle, setClockStyle] = useState("flip");
  const [ambientAudio, setAmbientAudio] = useState(false);

  // Widget settings
  const [widgetWeather, setWidgetWeather] = useState(true);
  const [widgetCalendar, setWidgetCalendar] = useState(true);
  const [widgetBattery, setWidgetBattery] = useState(true);
  const [widgetSpotify, setWidgetSpotify] = useState(false);
  const [widgetPomodoro, setWidgetPomodoro] = useState(false);
  const [widgetQuotes, setWidgetQuotes] = useState(true);

  // Launcher settings
  const [launcherEnabled, setLauncherEnabled] = useState(true);
  const [launcherSize, setLauncherSize] = useState(48);
  const [launcherOpacity, setLauncherOpacity] = useState(50);
  const [launcherPrivacy, setLauncherPrivacy] = useState(false);

  // Change Credentials State
  const [showChangeCreds, setShowChangeCreds] = useState(false);
  const [isVerifiedForChange, setIsVerifiedForChange] = useState(false);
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

        const styleVal = await getSetting("clock_style", "flip");
        setClockStyle(styleVal);

        const lenVal = await getSetting("pin_length", "6");
        setCredLength(parseInt(lenVal, 10) || 6);

        const audioVal = await getSetting("ambient_audio", "false");
        setAmbientAudio(audioVal === "true");

        const wWeather = await getSetting("widget_weather", "true");
        setWidgetWeather(wWeather === "true");

        const wCalendar = await getSetting("widget_calendar", "true");
        setWidgetCalendar(wCalendar === "true");

        const wBattery = await getSetting("widget_battery", "true");
        setWidgetBattery(wBattery === "true");

        const wSpotify = await getSetting("widget_spotify", "false");
        setWidgetSpotify(wSpotify === "true");

        const wPomodoro = await getSetting("widget_pomodoro", "false");
        setWidgetPomodoro(wPomodoro === "true");

        const wQuotes = await getSetting("widget_quotes", "true");
        setWidgetQuotes(wQuotes === "true");

        // Launcher values
        const lEnabled = await getSetting("launcher_enabled", "true");
        setLauncherEnabled(lEnabled === "true");

        const lSize = await getSetting("launcher_size", "48");
        setLauncherSize(parseInt(lSize, 10) || 48);

        const lOpacity = await getSetting("launcher_opacity", "50");
        setLauncherOpacity(parseInt(lOpacity, 10) || 50);

        const lPrivacy = await getSetting("launcher_privacy", "false");
        setLauncherPrivacy(lPrivacy === "true");

        setDbLoading(false);
      } catch (err) {
        console.error("Failed to load settings data", err);
        setDbLoading(false);
      }
    };
    loadSettings();
  }, []);

  const handleVerifyForChange = async (input: string): Promise<boolean> => {
    try {
      const isValid = await verifyPassword(input, savedHash);
      if (isValid) {
        setIsVerifiedForChange(true);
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

  const handleToggleAudio = async (checked: boolean) => {
    setAmbientAudio(checked);
    await setSetting("ambient_audio", checked ? "true" : "false");
  };

  const handleChangeTimeFormat = async (format: string) => {
    setTimeFormat(format);
    await setSetting("time_format", format);
  };

  const handleChangeClockSize = async (size: string) => {
    setClockSize(size);
    await setSetting("clock_size", size);
  };

  const handleChangeClockStyle = async (style: string) => {
    setClockStyle(style);
    await setSetting("clock_style", style);
  };

  const handleToggleWidget = async (key: string, value: boolean, setter: (val: boolean) => void) => {
    setter(value);
    await setSetting(key, value ? "true" : "false");
  };

  const handleToggleLauncher = async (checked: boolean) => {
    setLauncherEnabled(checked);
    await setSetting("launcher_enabled", checked ? "true" : "false");
    try {
      const launcher = await WebviewWindow.getByLabel("launcher");
      if (checked) {
        if (launcher) {
          await launcher.show();
        } else {
          await invoke("create_launcher_window");
        }
      } else {
        if (launcher) {
          await launcher.hide();
        }
      }
    } catch (e) {
      console.warn(e);
    }
  };

  const handleChangeLauncherSize = async (size: number) => {
    setLauncherSize(size);
    await setSetting("launcher_size", size.toString());
  };

  const handleChangeLauncherOpacity = async (opacity: number) => {
    setLauncherOpacity(opacity);
    await setSetting("launcher_opacity", opacity.toString());
  };

  const handleToggleLauncherPrivacy = async (checked: boolean) => {
    setLauncherPrivacy(checked);
    await setSetting("launcher_privacy", checked ? "true" : "false");
    try {
      const launcher = await WebviewWindow.getByLabel("launcher");
      if (launcher) {
        await invoke("set_capture_protection", { window: launcher, protect: checked });
      }
    } catch (e) {
      console.warn(e);
    }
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
        setIsVerifiedForChange(false);
        setCredsSuccess(false);
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setCredsError(`Failed to update credentials: ${err.message || err}`);
    }
  };

  const categories = ["Classic", "Nature", "Ambient", "Futuristic", "Seasons", "Retro", "Context-Aware"] as const;

  if (dbLoading) {
    return (
      <div className="w-full h-full min-h-screen bg-[#0c0f1d] flex items-center justify-center text-white">
        <p className="text-sm text-gray-400">Loading configuration...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 select-none animate-fade-in">
      <div className="w-full max-w-xl glass p-8 rounded-2xl flex flex-col gap-5 overflow-y-auto max-h-[85vh] scrollbar-thin">
        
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

        {/* Tab Navigation */}
        <div className="flex border-b border-[var(--divider)] gap-4 pb-2 text-xs uppercase tracking-widest font-semibold text-[var(--text-secondary)]">
          {(["profile", "themes", "clock", "widgets", "launcher"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setShowChangeCreds(false);
                setIsVerifiedForChange(false);
              }}
              className={`pb-1 cursor-pointer transition-colors relative ${
                activeTab === tab
                  ? "text-[var(--text-primary)] font-bold"
                  : "hover:text-[var(--text-primary)]"
              }`}
            >
              <span>
                {tab === "widgets" ? "Widgets & Audio" : tab === "profile" ? "Security" : tab === "launcher" ? "Floating Launcher" : tab}
              </span>
              {activeTab === tab && (
                <div className="absolute -bottom-[9px] left-0 right-0 h-0.5 bg-[var(--accent)]" />
              )}
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        <div className="flex-grow flex flex-col gap-4 py-2 min-h-[300px]">
          
          {/* Tab 1: Profile & Security */}
          {activeTab === "profile" && (
            <div className="flex flex-col gap-4 animate-fade-in">
              {showChangeCreds ? (
                /* Credentials Change Flow */
                !isVerifiedForChange ? (
                  /* Step 1: Verify current credential first */
                  <div className="flex flex-col items-center gap-6 py-4">
                    <div className="text-center space-y-1">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)] uppercase tracking-wider">
                        Verify Current Credentials
                      </h3>
                      <p className="text-[10px] text-[var(--text-secondary)]">
                        Authenticate before altering your lock configurations.
                      </p>
                    </div>

                    {authMode === "pin" ? (
                      <PinInput
                        pinLength={credLength}
                        onVerify={handleVerifyForChange}
                        onSuccess={() => setIsVerifiedForChange(true)}
                        onForgotPassword={() => {}}
                      />
                    ) : (
                      <PasswordInput
                        passwordLength={credLength}
                        onVerify={handleVerifyForChange}
                        onSuccess={() => setIsVerifiedForChange(true)}
                        onForgotPassword={() => {}}
                      />
                    )}

                    <button
                      type="button"
                      onClick={() => setShowChangeCreds(false)}
                      className="text-xs text-[var(--text-secondary)] hover:text-white transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  /* Step 2: Render new credentials update form */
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
                        onClick={() => {
                          setShowChangeCreds(false);
                          setIsVerifiedForChange(false);
                        }}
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
                )
              ) : (
                /* Profile / Name Settings */
                <>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs text-[var(--text-secondary)]">Display Name</label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => onChangeName(e.target.value)}
                      className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--divider)] rounded-xl py-2.5 px-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-3 mt-4 border-t border-[var(--divider)] pt-4">
                    <h4 className="text-xs text-[var(--text-secondary)] font-semibold uppercase tracking-wider">
                      Security Controls
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowChangeCreds(true)}
                      className="w-full text-center py-3 rounded-xl border border-[var(--divider)] text-xs text-[var(--text-primary)] hover:bg-[rgba(255,255,255,0.05)] font-semibold transition-colors cursor-pointer"
                    >
                      Change PIN / Password Credentials
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Tab 2: Theme Gallery */}
          {activeTab === "themes" && (
            <div className="flex flex-col gap-4 animate-fade-in">
              <div className="flex flex-col gap-4 max-h-[320px] overflow-y-auto pr-2 scrollbar-thin">
                {categories.map((category) => {
                  const categoryThemes = Object.values(THEMES).filter(t => t.category === category);
                  if (categoryThemes.length === 0) return null;

                  return (
                    <div key={category} className="flex flex-col gap-2">
                      <span className="text-[9px] uppercase font-bold tracking-widest text-[var(--text-secondary)] border-b border-[var(--divider)] pb-0.5">
                        {category}
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {categoryThemes.map((t) => (
                          <button
                            type="button"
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
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 3: Clock Style Settings */}
          {activeTab === "clock" && (
            <div className="flex flex-col gap-4 animate-fade-in">
              {/* Clock Style */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Clock Style</label>
                <div className="grid grid-cols-5 gap-2">
                  {["flip", "digital", "analog", "minimal", "holographic"].map((st) => (
                    <button
                      key={st}
                      onClick={() => handleChangeClockStyle(st)}
                      className={`text-center capitalize text-[10px] py-2 rounded-lg border transition-all cursor-pointer ${
                        clockStyle === st
                          ? "border-[var(--accent)] bg-[rgba(255,255,255,0.05)] font-semibold"
                          : "border-[var(--divider)] text-[var(--text-secondary)] hover:text-white"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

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
              <div className="flex flex-col gap-1.5">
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

              {/* Show Seconds toggle */}
              <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-medium bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-3.5 px-4 cursor-pointer select-none">
                <span>Show Seconds</span>
                <input
                  type="checkbox"
                  checked={showSeconds}
                  onChange={(e) => handleToggleSeconds(e.target.checked)}
                  className="w-4 h-4 cursor-pointer accent-[var(--accent)]"
                />
              </label>
            </div>
          )}

          {/* Tab 4: Widgets & Audio Settings */}
          {activeTab === "widgets" && (
            <div className="flex flex-col gap-4 animate-fade-in">
              {/* Soundscape Control */}
              <div className="flex flex-col gap-2">
                <label className="text-xs text-[var(--text-secondary)]">Ambient Audio loop</label>
                <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-medium bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-3 px-4 cursor-pointer select-none">
                  <span>Enable Ambient Soundscapes</span>
                  <input
                    type="checkbox"
                    checked={ambientAudio}
                    onChange={(e) => handleToggleAudio(e.target.checked)}
                    className="w-4 h-4 cursor-pointer accent-[var(--accent)]"
                  />
                </label>
              </div>

              {/* Widgets Grid */}
              <div className="flex flex-col gap-2 mt-2">
                <label className="text-xs text-[var(--text-secondary)]">Active Widgets</label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-medium bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-3 px-4 cursor-pointer select-none">
                    <span>Weather</span>
                    <input
                      type="checkbox"
                      checked={widgetWeather}
                      onChange={(e) => handleToggleWidget("widget_weather", e.target.checked, setWidgetWeather)}
                      className="w-4 h-4 cursor-pointer accent-[var(--accent)]"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-medium bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-3 px-4 cursor-pointer select-none">
                    <span>Calendar</span>
                    <input
                      type="checkbox"
                      checked={widgetCalendar}
                      onChange={(e) => handleToggleWidget("widget_calendar", e.target.checked, setWidgetCalendar)}
                      className="w-4 h-4 cursor-pointer accent-[var(--accent)]"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-medium bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-3 px-4 cursor-pointer select-none">
                    <span>Battery Info</span>
                    <input
                      type="checkbox"
                      checked={widgetBattery}
                      onChange={(e) => handleToggleWidget("widget_battery", e.target.checked, setWidgetBattery)}
                      className="w-4 h-4 cursor-pointer accent-[var(--accent)]"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-medium bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-3 px-4 cursor-pointer select-none">
                    <span>Spotify Media</span>
                    <input
                      type="checkbox"
                      checked={widgetSpotify}
                      onChange={(e) => handleToggleWidget("widget_spotify", e.target.checked, setWidgetSpotify)}
                      className="w-4 h-4 cursor-pointer accent-[var(--accent)]"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-medium bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-3 px-4 cursor-pointer select-none">
                    <span>Pomodoro Timer</span>
                    <input
                      type="checkbox"
                      checked={widgetPomodoro}
                      onChange={(e) => handleToggleWidget("widget_pomodoro", e.target.checked, setWidgetPomodoro)}
                      className="w-4 h-4 cursor-pointer accent-[var(--accent)]"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-medium bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-3 px-4 cursor-pointer select-none">
                    <span>Daily Quotes</span>
                    <input
                      type="checkbox"
                      checked={widgetQuotes}
                      onChange={(e) => handleToggleWidget("widget_quotes", e.target.checked, setWidgetQuotes)}
                      className="w-4 h-4 cursor-pointer accent-[var(--accent)]"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: Floating Launcher */}
          {activeTab === "launcher" && (
            <div className="flex flex-col gap-4 animate-fade-in text-white text-xs">
              {/* Enable Launcher */}
              <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-medium bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-3.5 px-4 cursor-pointer select-none">
                <span>Enable Floating Launcher</span>
                <input
                  type="checkbox"
                  checked={launcherEnabled}
                  onChange={(e) => handleToggleLauncher(e.target.checked)}
                  className="w-4 h-4 cursor-pointer accent-[var(--accent)]"
                />
              </label>

              {launcherEnabled && (
                <>
                  {/* Size buttons */}
                  <div className="flex flex-col gap-1.5 mt-1">
                    <label className="text-xs text-[var(--text-secondary)]">Launcher Button Size</label>
                    <div className="grid grid-cols-5 gap-2">
                      {[32, 40, 48, 56, 64].map((sz) => (
                        <button
                          key={sz}
                          onClick={() => handleChangeLauncherSize(sz)}
                          className={`text-center text-xs py-2 rounded-lg border transition-all cursor-pointer ${
                            launcherSize === sz
                              ? "border-[var(--accent)] bg-[rgba(255,255,255,0.05)] font-semibold text-[var(--text-primary)]"
                              : "border-[var(--divider)] text-[var(--text-secondary)] hover:text-white"
                          }`}
                        >
                          {sz}px
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Opacity slider */}
                  <div className="flex flex-col gap-1.5 mt-2">
                    <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                      <span>Idle Opacity</span>
                      <span className="font-bold text-[var(--text-primary)]">{launcherOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={launcherOpacity}
                      onChange={(e) => handleChangeLauncherOpacity(parseInt(e.target.value, 10))}
                      className="w-full cursor-pointer accent-[var(--accent)]"
                    />
                  </div>

                  {/* Privacy checkbox */}
                  <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-medium bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-3.5 px-4 cursor-pointer select-none mt-2">
                    <span>Screen Capture Protection (Privacy)</span>
                    <input
                      type="checkbox"
                      checked={launcherPrivacy}
                      onChange={(e) => handleToggleLauncherPrivacy(e.target.checked)}
                      className="w-4 h-4 cursor-pointer accent-[var(--accent)]"
                    />
                  </label>
                </>
              )}
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="flex justify-end pt-3 border-t border-[var(--divider)]">
          <button
            onClick={onClose}
            className="bg-[var(--accent)] text-[var(--bg)] text-xs uppercase tracking-widest font-semibold py-2.5 px-6 rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
          >
            Save & Exit
          </button>
        </div>
      </div>
    </div>
  );
};
