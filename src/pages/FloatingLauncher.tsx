import React, { useState, useEffect } from "react";
import { useTheme } from "../hooks/useTheme";
import { getSetting } from "../utils/db";
import { invoke } from "@tauri-apps/api/core";
import { WebviewWindow } from "@tauri-apps/api/webviewWindow";

export const FloatingLauncher: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showContextMenu, setShowContextMenu] = useState(false);
  
  // Settings configurations
  const [launcherSize, setLauncherSize] = useState(48); // default px size
  const [launcherOpacity, setLauncherOpacity] = useState(0.5); // default idle opacity
  const [hovered, setHovered] = useState(false);

  // Initialize display capture exclusion and settings
  useEffect(() => {
    const loadSettings = async () => {
      const pScreen = await getSetting("launcher_privacy", "false");
      const protect = pScreen === "true";

      try {
        const { getCurrentWindow } = await import("@tauri-apps/api/window");
        await invoke("set_capture_protection", { 
          window: getCurrentWindow(), 
          protect 
        });
      } catch (err) {
        console.warn("Could not set display affinity privacy", err);
      }

      const szVal = await getSetting("launcher_size", "48");
      setLauncherSize(parseInt(szVal, 10) || 48);

      const opVal = await getSetting("launcher_opacity", "50");
      setLauncherOpacity((parseInt(opVal, 10) || 50) / 100);
    };
    loadSettings();
  }, []);

  // Handle resizing window dynamically on hover expansion
  useEffect(() => {
    const resizeWindow = async () => {
      try {
        const { getCurrentWindow, LogicalSize } = await import("@tauri-apps/api/window");
        const win = getCurrentWindow();
        if (isExpanded) {
          await win.setSize(new LogicalSize(240, 320));
        } else {
          // Add extra size bounds for circular borders and hover triggers
          await win.setSize(new LogicalSize(launcherSize + 16, launcherSize + 16));
        }
      } catch (e) {
        console.warn("Failed to resize launcher window overlay", e);
      }
    };
    resizeWindow();
  }, [isExpanded, launcherSize]);

  const handleMouseDown = async (e: React.MouseEvent) => {
    // Only drag with left click, when not expanded, and not right click context menu
    if (e.button === 0 && !isExpanded && !showContextMenu) {
      try {
        const { getCurrentWindow } = await import("@tauri-apps/api/window");
        await getCurrentWindow().startDragging();
      } catch (err) {
        console.warn(err);
      }
    }
  };

  const handleMouseEnter = () => {
    setHovered(true);
    // Expand to show Actions list on hover
    setIsExpanded(true);
    setShowContextMenu(false);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setIsExpanded(false);
    setShowContextMenu(false);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isExpanded) {
      setShowContextMenu(true);
    }
  };

  const triggerLock = async () => {
    try {
      await invoke("lock_app");
      setIsExpanded(false);
    } catch (err) {
      console.error(err);
    }
  };

  const openSettings = async () => {
    try {
      const appWin = await WebviewWindow.getByLabel("main");
      if (appWin) {
        await appWin.show();
        await appWin.setFocus();
      }
      setIsExpanded(false);
    } catch (e) {
      console.error(e);
    }
  };

  const closeApp = () => {
    localStorage.removeItem("theme"); // clear volatile
    invoke("unlock_app").then(() => {
      // Exit app process
      invoke("exit_app");
    });
  };

  const activeOpacity = hovered || isExpanded || showContextMenu ? 1.0 : launcherOpacity;

  return (
    <div 
      className="w-full h-full flex items-center justify-center select-none"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onContextMenu={handleContextMenu}
    >
      {isExpanded ? (
        /* Action Menu Panel */
        <div className="w-[220px] h-[300px] glass rounded-2xl p-4 flex flex-col gap-3 shadow-2xl border border-white/10 animate-fade-in text-white text-left select-none">
          <div className="flex justify-between items-center border-b border-white/10 pb-2">
            <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400">
              Lumora Overlay
            </span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-gray-300 capitalize">
              {theme}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <button
              onClick={triggerLock}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/5 hover:text-[var(--accent)] transition-all cursor-pointer text-left"
            >
              🔒 Lock Screen
            </button>
            <button
              onClick={openSettings}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/5 hover:text-[var(--accent)] transition-all cursor-pointer text-left"
            >
              ⚙️ Settings
            </button>
          </div>

          <div className="flex flex-col gap-1.5 border-t border-white/10 pt-2 mt-1">
            <span className="text-[9px] uppercase tracking-wider text-gray-500 font-medium px-3">
              Theme switcher
            </span>
            <div className="grid grid-cols-2 gap-1.5 px-1.5">
              {["classic", "oled", "cyberpunk", "hacker"].map((th) => (
                <button
                  key={th}
                  onClick={() => setTheme(th as any)}
                  className={`text-center py-1 rounded-lg text-[9px] font-bold border capitalize transition-all ${
                    theme === th
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                      : "border-white/10 text-gray-400 hover:border-white/20 hover:text-white"
                  }`}
                >
                  {th}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-auto border-t border-white/10 pt-2 flex justify-between items-center">
            <span className="text-[8px] text-gray-500 font-medium">v1.2.0</span>
            <button
              onClick={closeApp}
              className="text-[9px] font-bold text-red-400 hover:text-red-300 transition-colors uppercase tracking-widest cursor-pointer"
            >
              Shutdown
            </button>
          </div>
        </div>
      ) : showContextMenu ? (
        /* Right Click Context Menu Overlay */
        <div className="w-[120px] glass rounded-xl p-2 flex flex-col gap-1 shadow-2xl border border-white/10 animate-fade-in text-white text-xs select-none">
          <button
            onClick={triggerLock}
            className="w-full text-left px-2 py-1 rounded hover:bg-white/5 transition-colors cursor-pointer"
          >
            Lock Now
          </button>
          <button
            onClick={openSettings}
            className="w-full text-left px-2 py-1 rounded hover:bg-white/5 transition-colors cursor-pointer"
          >
            Settings
          </button>
          <div className="border-t border-white/10 my-0.5"></div>
          <button
            onClick={closeApp}
            className="w-full text-left px-2 py-1 rounded hover:bg-red-950/20 text-red-400 hover:text-red-300 transition-colors cursor-pointer"
          >
            Quit
          </button>
        </div>
      ) : (
        /* Compact Circular Button */
        <div
          onMouseDown={handleMouseDown}
          className="glass flex items-center justify-center cursor-move shadow-2xl border border-white/15 select-none active:scale-95 transition-all duration-300 hover:shadow-[0_0_12px_rgba(255,255,255,0.1)]"
          style={{
            width: `${launcherSize}px`,
            height: `${launcherSize}px`,
            borderRadius: "50%",
            opacity: activeOpacity,
            transition: "opacity 0.25s ease-in-out, transform 0.15s ease-in-out",
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-5 h-5 text-white/90 animate-pulse-slow"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
            />
          </svg>
        </div>
      )}
    </div>
  );
};
