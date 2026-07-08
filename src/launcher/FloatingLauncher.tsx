import { invoke } from "@tauri-apps/api/core";

function LockIcon({ size = 28 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function FloatingLauncher() {
  const handleLockClick = async () => {
    try {
      await invoke("simulate_lock_shortcut");
    } catch (e) {
      console.error("Failed to invoke simulate_lock_shortcut", e);
    }
  };

  return (
    <div
      data-tauri-drag-region
      className="w-[64px] h-[64px] flex items-center justify-center bg-black/40 backdrop-blur-md rounded-full border border-white/10 shadow-lg cursor-grab active:cursor-grabbing hover:bg-black/60 transition-colors"
      style={{
        borderRadius: "50%",
        overflow: "hidden"
      }}
    >
      <button
        onClick={handleLockClick}
        className="text-white/80 hover:text-white transition-colors p-4 rounded-full hover:bg-white/10 pointer-events-auto"
        aria-label="Lock Screen"
      >
        <LockIcon size={28} />
      </button>
    </div>
  );
}
