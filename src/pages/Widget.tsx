import { useState, useEffect, useRef } from "react";
import { getCurrentWindow, currentMonitor, PhysicalPosition } from "@tauri-apps/api/window";
import { invoke } from "@tauri-apps/api/core";
import { Store } from "@tauri-apps/plugin-store";
import "./Widget.css";

const WIDGET_SIZE = 64;

export function Widget() {
  const [isHovered, setIsHovered] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  
  const moveTimeoutRef = useRef<number | null>(null);
  const appWindow = getCurrentWindow();

  useEffect(() => {
    // Load saved position on mount
    const loadPos = async () => {
      try {
        const store = await Store.load("settings.json");
        const savedPos = await store.get<{ x: number; y: number }>("widgetPosition");
        if (savedPos) {
          await appWindow.setPosition(new PhysicalPosition(savedPos.x, savedPos.y));
        }
      } catch (e) {
        console.error("Failed to load widget position", e);
      }
    };
    loadPos();

    // Listen to window move events for debounce save & snap
    let unlisten: () => void;
    appWindow.onMoved(() => {
      if (moveTimeoutRef.current) {
        clearTimeout(moveTimeoutRef.current);
      }
      
      // If the window stops moving for 200ms, assume drag ended
      moveTimeoutRef.current = window.setTimeout(async () => {
        try {
          const monitor = await currentMonitor();
          if (monitor) {
            const bounds = monitor.size;
            const currentPos = await appWindow.innerPosition();
            
            let snapX = currentPos.x;
            let snapY = currentPos.y;
            const threshold = 30; // Snap distance

            if (snapX < threshold) snapX = 0;
            if (snapX > bounds.width - WIDGET_SIZE - threshold) snapX = bounds.width - WIDGET_SIZE;
            if (snapY < threshold) snapY = 0;
            if (snapY > bounds.height - WIDGET_SIZE - threshold) snapY = bounds.height - WIDGET_SIZE;

            if (snapX !== currentPos.x || snapY !== currentPos.y) {
              await appWindow.setPosition(new PhysicalPosition(snapX, snapY));
            }

            // Save new position
            const store = await Store.load("settings.json");
            await store.set("widgetPosition", { x: snapX, y: snapY });
            await store.save();
          }
        } catch (err) {
          console.error(err);
        }
      }, 200);
    }).then(f => unlisten = f);

    return () => {
      if (unlisten) unlisten();
      if (moveTimeoutRef.current) clearTimeout(moveTimeoutRef.current);
    };
  }, []);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const closeContextMenu = () => setContextMenu(null);

  const resetPosition = async () => {
    closeContextMenu();
    const monitor = await currentMonitor();
    if (monitor) {
      const bounds = monitor.size;
      const newX = bounds.width - WIDGET_SIZE - 20;
      const newY = bounds.height / 2 - WIDGET_SIZE / 2;
      await appWindow.setPosition(new PhysicalPosition(newX, newY));
      
      const store = await Store.load("settings.json");
      await store.set("widgetPosition", { x: newX, y: newY });
      await store.save();
    }
  };

  return (
    <div 
      className="widget-container"
      onContextMenu={handleContextMenu}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div 
        className={`widget-orb ${isHovered ? "hovered" : "idle"}`}
        data-tauri-drag-region
        onClick={() => invoke("simulate_lock_shortcut")}
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="widget-icon" data-tauri-drag-region>
          <path data-tauri-drag-region fillRule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clipRule="evenodd" />
        </svg>
      </div>

      {contextMenu && (
        <div className="widget-context-menu" style={{ left: 10, top: 10 }} onPointerDown={(e) => e.stopPropagation()}>
          <button onClick={() => { closeContextMenu(); invoke("simulate_lock_shortcut"); }}>🔒 Lock Now</button>
          <hr />
          <button onClick={resetPosition}>📍 Reset Position</button>
          <button onClick={() => { closeContextMenu(); /* Restart logic? */ }}>🔄 Restart Widget</button>
          <hr />
          <button onClick={() => { closeContextMenu(); appWindow.close(); }}>❌ Exit</button>
        </div>
      )}
    </div>
  );
}
