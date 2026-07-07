import { useState, useEffect } from "react";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LockScreen } from "./pages/LockScreen";
import { SetupWizard } from "./pages/SetupWizard";
import { Settings } from "./pages/Settings";
import { DefaultAuthScreen } from "./pages/DefaultAuthScreen";
import { FloatingLauncher } from "./pages/FloatingLauncher";
import { Store } from "@tauri-apps/plugin-store";

let store: Store | null = null;

const initStore = async () => {
  try {
    store = await Store.load("settings.json");
  } catch (err) {
    console.warn("Tauri Store not loaded, falling back to localStorage", err);
  }
};

function AppContent() {
  const [windowLabel, setWindowLabel] = useState("main");
  const [page, setPage] = useState<"lock" | "setup" | "settings" | "default-auth">("lock");
  const [displayName, setDisplayName] = useState<string>("Saurabh");

  // Determine window label on mount
  useEffect(() => {
    const getLabel = async () => {
      try {
        const { getCurrentWindow } = await import("@tauri-apps/api/window");
        setWindowLabel(getCurrentWindow().label);
      } catch (e) {
        console.warn("Failed to get window label, defaulting to main", e);
      }
    };
    getLabel();
  }, []);

  // Load user name on startup
  useEffect(() => {
    const loadProfile = async () => {
      await initStore();
      let savedName: string | null = null;
      if (store) {
        try {
          const val = await store.get<{ value: string }>("display_name");
          savedName = val ? val.value : null;
        } catch (e) {
          console.error("Error reading display name from store", e);
        }
      }
      if (!savedName) {
        savedName = localStorage.getItem("display_name");
      }
      if (savedName) {
        setDisplayName(savedName);
      }
    };
    loadProfile();
  }, []);

  // Update display name and save
  const handleUpdateName = async (newName: string) => {
    setDisplayName(newName);
    localStorage.setItem("display_name", newName);
    if (store) {
      try {
        await store.set("display_name", { value: newName });
        await store.save();
      } catch (e) {
        console.error("Error saving display name to store", e);
      }
    }
  };

  // If this window is the floating launcher, render its page layout
  if (windowLabel === "launcher") {
    return <FloatingLauncher />;
  }

  return (
    <div className="w-full h-full">
      {page === "lock" && (
        <LockScreen
          displayName={displayName}
          onOpenSettings={() => setPage("settings")}
          onOpenSetup={() => setPage("default-auth")}
        />
      )}
      {page === "default-auth" && (
        <DefaultAuthScreen
          onSuccess={() => setPage("setup")}
        />
      )}
      {page === "setup" && (
        <SetupWizard
          onComplete={async (name) => {
            await handleUpdateName(name);
            setPage("lock");
            try {
              const { getCurrentWindow } = await import("@tauri-apps/api/window");
              await getCurrentWindow().hide();
            } catch (e) {
              console.error("Failed to hide window on setup complete", e);
            }
          }}
          onCancel={() => setPage("lock")}
        />
      )}
      {page === "settings" && (
        <Settings
          displayName={displayName}
          onChangeName={handleUpdateName}
          onClose={async () => {
            setPage("lock");
            try {
              const { getCurrentWindow } = await import("@tauri-apps/api/window");
              await getCurrentWindow().hide();
            } catch (e) {
              console.error("Failed to hide window on settings close", e);
            }
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
