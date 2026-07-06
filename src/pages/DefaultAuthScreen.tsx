import React, { useState, useEffect } from "react";

interface DefaultAuthScreenProps {
  onSuccess: () => void;
}

export const DefaultAuthScreen: React.FC<DefaultAuthScreenProps> = ({ onSuccess }) => {
  const [password, setPassword] = useState("");
  const [isShaking, setIsShaking] = useState(false);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (password.length === 6) {
      if (password === "123456") {
        onSuccess();
      } else {
        setIsError(true);
        setIsShaking(true);
        setTimeout(() => {
          setPassword("");
          setIsShaking(false);
          setIsError(false);
        }, 600);
      }
    }
  }, [password, onSuccess]);

  return (
    <div className="w-full h-full min-h-screen bg-[#0c0f1d] text-white flex flex-col items-center justify-center p-6 select-none">
      <div className="absolute inset-0 overflow-hidden -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-indigo-700/10 filter blur-[120px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-violet-800/10 filter blur-[120px]"></div>
      </div>

      <div className="flex flex-col items-center justify-center gap-6 max-w-sm w-full text-center">
        <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shadow-lg mb-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-indigo-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
          </svg>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">Lumora Initialisation</h1>
          <p className="text-sm text-gray-400">
            Please enter the default application password to unlock the Setup Wizard.
          </p>
        </div>

        <div className={`w-full relative mt-4 ${isShaking ? "animate-shake" : ""}`}>
          <input
            type="password"
            maxLength={12}
            value={password}
            onChange={(e) => setPassword(e.target.value.replace(/\D/g, ""))}
            placeholder="••••••"
            className={`w-full tracking-[1.5em] text-center text-2xl font-mono py-4 px-6 rounded-2xl bg-white/5 border transition-all duration-300 focus:outline-none focus:ring-2 ${
              isError
                ? "border-red-500/50 focus:ring-red-500/50 text-red-400"
                : "border-white/10 focus:border-indigo-500/50 focus:ring-indigo-500/30 text-white"
            }`}
            autoFocus
          />
        </div>

        <p className="text-xs text-gray-500 mt-2">
          The default installation password is 6 digits.
        </p>
      </div>
    </div>
  );
};
