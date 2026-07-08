import { useState, useEffect } from "react";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LockScreen } from "./pages/LockScreen";
import { SetupWizard } from "./pages/SetupWizard";
import { Settings } from "./pages/Settings";
import { DefaultAuthScreen } from "./pages/DefaultAuthScreen";
import { FloatingLauncher } from "./launcher/FloatingLauncher";
import { Store } from "@tauri-apps/plugin-store";
import { getCurrentWindow } from "@tauri-apps/api/window";

let store: Store | null = null;

const initStore = async () => {
  try {
    store = await Store.load("settings.json");
  } catch (err) {
    console.warn("Tauri Store not loaded, falling back to localStorage", err);
  }
};

function AppContent() {
  const [page, setPage] = useState<"launcher" | "lock" | "setup" | "settings" | "default-auth">("launcher");
  const [displayName, setDisplayName] = useState<string>("Saurabh");
  const [windowLabel, setWindowLabel] = useState<string>("");

  useEffect(() => {
    const init = async () => {
      const currentWindow = getCurrentWindow();
      const label = currentWindow.label;
      windowLabel;
      setWindowLabel(label);

      if (label.startsWith("lock_")) {
        setPage("lock");
      } else {
        setPage("launcher");
      }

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
    init();
  }, []);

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

  return (
    <div className={`w-full h-full ${page === "launcher" ? "flex items-center justify-center" : ""} ${page !== "launcher" ? "app-background" : ""}`}>
      {page === "launcher" && (
        <FloatingLauncher />
      )}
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
            setPage("launcher");
            try {
              const { getCurrentWindow } = await import("@tauri-apps/api/window");
              await getCurrentWindow().hide();
            } catch (e) {
              console.error("Failed to hide window on setup complete", e);
            }
          }}
          onCancel={() => setPage("launcher")}
        />
      )}
      {page === "settings" && (
        <Settings
          displayName={displayName}
          onChangeName={handleUpdateName}
          onClose={async () => {
            setPage("launcher");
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
