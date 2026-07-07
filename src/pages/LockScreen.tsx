import React, { useState, useEffect } from "react";
import { useTime } from "../hooks/useTime";
import { useTheme } from "../hooks/useTheme";
import { THEMES, ThemeName } from "../themes";
import { Greeting } from "../components/FlipClock/Greeting";
import { FlipClock } from "../components/FlipClock/FlipClock";
import { DigitalClock } from "../components/FlipClock/DigitalClock";
import { AnalogClock } from "../components/FlipClock/AnalogClock";
import { MinimalClock } from "../components/FlipClock/MinimalClock";
import { HolographicClock } from "../components/FlipClock/HolographicClock";
import { DateDisplay } from "../components/FlipClock/DateDisplay";
import { PinInput } from "../components/Auth/PinInput";
import { PasswordInput } from "../components/Auth/PasswordInput";
import { ForgotPassword } from "../components/Auth/ForgotPassword";
import { WindowsHelloPrompt } from "../components/Auth/WindowsHelloPrompt";
import { AmbientBackground } from "../components/Background/AmbientBackground";
import { WeatherWidget } from "../components/Widgets/WeatherWidget";
import { CalendarWidget } from "../components/Widgets/CalendarWidget";
import { BatteryWidget } from "../components/Widgets/BatteryWidget";
import { QuoteWidget } from "../components/Widgets/QuoteWidget";
import { SpotifyWidget } from "../components/Widgets/SpotifyWidget";
import { PomodoroWidget } from "../components/Widgets/PomodoroWidget";
import { getDb, getSetting } from "../utils/db";
import { verifyPassword } from "../utils/authService";
import { getDynamicTheme } from "../utils/dynamicTheme";
import { audioService } from "../utils/audioService";
import { invoke } from "@tauri-apps/api/core";

interface LockScreenProps {
  displayName: string;
  onOpenSettings: () => void;
  onOpenSetup: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ 
  displayName, 
  onOpenSettings,
  onOpenSetup 
}) => {
  const [is24Hour, setIs24Hour] = useState(false);
  const { hours, minutes, seconds, period, day, month, date, greeting } = useTime(is24Hour);
  const { theme, setTheme } = useTheme();
  
  const [resolvedTheme, setResolvedTheme] = useState<ThemeName>(theme);
  const [showThemeSelector, setShowThemeSelector] = useState(false);
  const [authState, setAuthState] = useState<"clock" | "input" | "forgot">("clock");
  const [authMode, setAuthMode] = useState<"pin" | "password">("pin");
  const [savedHash, setSavedHash] = useState("");
  const [showSeconds, setShowSeconds] = useState(true);
  const [clockSize, setClockSize] = useState("auto");
  const [clockStyle, setClockStyle] = useState("flip");
  const [credLength, setCredLength] = useState(6);

  // Widget Toggles
  const [showWeather, setShowWeather] = useState(true);
  const [showCalendar, setShowCalendar] = useState(true);
  const [showBattery, setShowBattery] = useState(true);
  const [showQuotes, setShowQuotes] = useState(true);
  const [showSpotify, setShowSpotify] = useState(false);
  const [showPomodoro, setShowPomodoro] = useState(false);

  // Load settings
  useEffect(() => {
    const loadSettings = async () => {
      const secVal = await getSetting("show_seconds", "true");
      setShowSeconds(secVal === "true");

      const fmtVal = await getSetting("time_format", "12");
      setIs24Hour(fmtVal === "24");

      const szVal = await getSetting("clock_size", "auto");
      setClockSize(szVal);

      const styleVal = await getSetting("clock_style", "flip");
      setClockStyle(styleVal);

      const lenVal = await getSetting("pin_length", "6");
      setCredLength(parseInt(lenVal, 10) || 6);

      const audioVal = await getSetting("ambient_audio", "false");
      audioService.setMute(audioVal !== "true");

      // Widget settings
      const wWeather = await getSetting("widget_weather", "true");
      setShowWeather(wWeather === "true");

      const wCalendar = await getSetting("widget_calendar", "true");
      setShowCalendar(wCalendar === "true");

      const wBattery = await getSetting("widget_battery", "true");
      setShowBattery(wBattery === "true");

      const wQuotes = await getSetting("widget_quotes", "true");
      setShowQuotes(wQuotes === "true");

      const wSpotify = await getSetting("widget_spotify", "false");
      setShowSpotify(wSpotify === "true");

      const wPomodoro = await getSetting("widget_pomodoro", "false");
      setShowPomodoro(wPomodoro === "true");
    };
    loadSettings();
  }, [authState]); // Reload when returning to clock face

  // Resolve dynamic theme
  useEffect(() => {
    const resolveActiveTheme = async () => {
      if (theme === "dynamic") {
        const hrInt = parseInt(hours, 10) || new Date().getHours();
        const activeTheme = await getDynamicTheme({ hours: hrInt });
        setResolvedTheme(activeTheme);
      } else {
        setResolvedTheme(theme);
      }
    };
    resolveActiveTheme();
  }, [theme, hours]);

  // Audio playback management
  useEffect(() => {
    if (authState === "clock") {
      audioService.playThemeAudio(resolvedTheme);
    } else {
      audioService.stop();
    }
    return () => {
      audioService.stop();
    };
  }, [resolvedTheme, authState]);

  // Check registration and credential modes
  useEffect(() => {
    const checkUser = async () => {
      try {
        const db = await getDb();
        const users = await db.select<{ display_name: string; password_hash: string; auth_mode: string }[]>(
          "SELECT display_name, password_hash, auth_mode FROM user LIMIT 1"
        );

        if (users.length === 0) {
          onOpenSetup();
        } else {
          setAuthMode(users[0].auth_mode as "pin" | "password");
          setSavedHash(users[0].password_hash);
        }
      } catch (err) {
        console.warn("Could not check user registration", err);
      }
    };
    checkUser();
  }, [onOpenSetup]);

  // Click or keypress opens password input overlay
  useEffect(() => {
    if (authState !== "clock") return;

    const handleInteract = () => {
      setAuthState("input");
    };

    window.addEventListener("keydown", handleInteract);
    window.addEventListener("click", handleInteract);

    return () => {
      window.removeEventListener("keydown", handleInteract);
      window.removeEventListener("click", handleInteract);
    };
  }, [authState]);

  const handleVerify = async (input: string): Promise<boolean> => {
    try {
      return await verifyPassword(input, savedHash);
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleSuccess = async () => {
    try {
      await invoke("unlock_app");
      setAuthState("clock");
    } catch (err) {
      console.error("Failed to dismiss lock screens", err);
      setAuthState("clock");
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between py-12 px-6 overflow-hidden select-none">
      <AmbientBackground theme={resolvedTheme} />
      
      {/* Top Bar / Actions */}
      <div className="w-full max-w-6xl flex justify-between items-center z-10">
        <button 
          onClick={onOpenSetup}
          className="text-xs uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-200 cursor-pointer"
        >
          Setup Wizard
        </button>
        
        <div className="flex gap-4 items-center">
          <button 
            onClick={() => setShowThemeSelector(!showThemeSelector)}
            className="text-xs uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-200 cursor-pointer"
          >
            Themes
          </button>
          <button 
            onClick={onOpenSettings}
            className="text-xs uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-200 cursor-pointer"
          >
            Settings
          </button>
        </div>
      </div>

      {/* Floating Theme Selector (Scrollable Theme Gallery Preview) */}
      {showThemeSelector && (
        <div className="absolute top-24 right-6 glass p-4 rounded-xl flex flex-col gap-2 z-20 w-52 max-h-[70vh] overflow-y-auto scrollbar-thin">
          <h4 className="text-xs uppercase tracking-wider text-[var(--text-secondary)] mb-2 border-b border-[var(--divider)] pb-1">
            Theme Gallery
          </h4>
          {Object.values(THEMES).map((t) => (
            <button
              key={t.name}
              onClick={() => {
                setTheme(t.name);
                setShowThemeSelector(false);
              }}
              className={`text-left text-xs py-1.5 px-2 rounded-lg transition-colors cursor-pointer flex justify-between items-center ${
                theme === t.name 
                  ? "bg-[var(--accent)] text-[var(--bg)] font-medium" 
                  : "text-[var(--text-primary)] hover:bg-[rgba(255,255,255,0.05)]"
              }`}
            >
              <span>{t.displayName}</span>
              <span className="text-[9px] opacity-60 uppercase tracking-widest">{t.category}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main Lock Screen Display */}
      {authState === "clock" && (
        <div className="flex flex-col items-center justify-center flex-grow gap-8 z-10 cursor-pointer animate-fade-in w-full">
          <Greeting greeting={greeting} name={displayName} />
          
          <div className={`size-${clockSize}`}>
            {clockStyle === "digital" && (
              <DigitalClock hours={hours} minutes={minutes} seconds={seconds} period={is24Hour ? "" : period} showSeconds={showSeconds} />
            )}
            {clockStyle === "analog" && (
              <AnalogClock hours={hours} minutes={minutes} seconds={seconds} showSeconds={showSeconds} />
            )}
            {clockStyle === "minimal" && (
              <MinimalClock hours={hours} minutes={minutes} seconds={seconds} period={is24Hour ? "" : period} showSeconds={showSeconds} />
            )}
            {clockStyle === "holographic" && (
              <HolographicClock hours={hours} minutes={minutes} seconds={seconds} period={is24Hour ? "" : period} showSeconds={showSeconds} />
            )}
            {clockStyle === "flip" && (
              <FlipClock hours={hours} minutes={minutes} seconds={seconds} period={is24Hour ? "" : period} showSeconds={showSeconds} />
            )}
          </div>

          <DateDisplay day={day} month={month} date={date} />
        </div>
      )}

      {/* Auth Input Overlay */}
      {authState === "input" && (
        <div className="flex flex-col items-center justify-center flex-grow z-10 animate-fade-in w-full">
          <div className="glass p-8 rounded-2xl flex flex-col items-center gap-6 shadow-2xl border border-[rgba(255,255,255,0.06)] bg-black/40">
            <h3 className="text-sm font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
              Enter Credentials
            </h3>
            
            {authMode === "pin" ? (
              <PinInput
                pinLength={credLength}
                onVerify={handleVerify}
                onSuccess={handleSuccess}
                onForgotPassword={() => setAuthState("forgot")}
              />
            ) : (
              <PasswordInput
                passwordLength={credLength}
                onVerify={handleVerify}
                onSuccess={handleSuccess}
                onForgotPassword={() => setAuthState("forgot")}
              />
            )}

            <WindowsHelloPrompt onSuccess={handleSuccess} />

            <button
              onClick={(e) => {
                e.stopPropagation();
                setAuthState("clock");
              }}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer mt-1"
            >
              Back to clock
            </button>
          </div>
        </div>
      )}

      {/* Forgot Password Recovery Mode Overlay */}
      {authState === "forgot" && (
        <div className="flex flex-col items-center justify-center flex-grow z-10 animate-fade-in w-full">
          <ForgotPassword
            onSuccess={handleSuccess}
            onCancel={() => setAuthState("input")}
          />
        </div>
      )}

      {/* Bottom Widgets Bar */}
      {authState === "clock" && (
        <div className="w-full max-w-6xl flex flex-wrap justify-center items-center gap-4 z-10 mt-6 pb-6">
          {showWeather && <WeatherWidget />}
          {showCalendar && <CalendarWidget />}
          {showBattery && <BatteryWidget />}
          {showSpotify && <SpotifyWidget />}
          {showPomodoro && <PomodoroWidget />}
          {showQuotes && <QuoteWidget />}
        </div>
      )}
    </div>
  );
};
