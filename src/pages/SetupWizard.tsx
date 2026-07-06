import React, { useState } from "react";
import { THEMES } from "../themes";
import { useTheme } from "../hooks/useTheme";
import { getDb } from "../utils/db";
import { hashPassword, hashSecurityAnswer, generateRecoveryCode } from "../utils/authService";

interface SetupWizardProps {
  onComplete: (name: string) => void;
  onCancel: () => void;
}

const QUESTIONS = [
  "What was the name of your first school?",
  "What was your childhood nickname?",
  "What city were you born in?",
  "What was your first pet's name?",
  "What is your favorite movie?",
  "What was your dream job?"
];

export const SetupWizard: React.FC<SetupWizardProps> = ({ onComplete, onCancel }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [authMode, setAuthMode] = useState<"pin" | "password">("pin");
  
  // Credentials
  const [pin, setPin] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Security Questions
  const [q1, setQ1] = useState(QUESTIONS[0]);
  const [a1, setA1] = useState("");
  const [q2, setQ2] = useState(QUESTIONS[1]);
  const [a2, setA2] = useState("");
  const [q3, setQ3] = useState(QUESTIONS[2]);
  const [a3, setA3] = useState("");

  // Recovery Code
  const [plainCode, setPlainCode] = useState("");
  const [hashedCode, setHashedCode] = useState("");
  const [savedRecoveryCode, setSavedRecoveryCode] = useState(false);

  const { theme, setTheme } = useTheme();
  const [errorMsg, setErrorMsg] = useState("");

  const handleNext = async () => {
    setErrorMsg("");

    if (step === 1) {
      if (!name.trim()) {
        setErrorMsg("Please enter your display name.");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      // Choice of PIN/Password
      setStep(3);
    } else if (step === 3) {
      // Credential Entry
      if (authMode === "pin") {
        if (pin.length < 4 || pin.length > 12) {
          setErrorMsg("PIN must be between 4 and 12 digits.");
          return;
        }
      } else {
        if (password.length < 4 || password.length > 12) {
          setErrorMsg("Password must be between 4 and 12 characters.");
          return;
        }
        if (password !== confirmPassword) {
          setErrorMsg("Passwords do not match.");
          return;
        }
      }
      setStep(4);
    } else if (step === 4) {
      // Security Questions
      if (!a1.trim() || !a2.trim() || !a3.trim()) {
        setErrorMsg("Please answer all security questions.");
        return;
      }
      if (q1 === q2 || q2 === q3 || q1 === q3) {
        setErrorMsg("Please select distinct security questions.");
        return;
      }

      // Generate Recovery Code
      try {
        const [plain, hashed] = await generateRecoveryCode();
        setPlainCode(plain);
        setHashedCode(hashed);
        setStep(5);
      } catch (err) {
        setErrorMsg("Error generating recovery codes.");
      }
    } else if (step === 5) {
      if (!savedRecoveryCode) {
        setErrorMsg("Please confirm that you have stored the recovery code securely.");
        return;
      }
      setStep(6);
    } else if (step === 6) {
      // Save all details to SQLite DB
      try {
        const db = await getDb();
        
        // Hash credentials
        const credHash = await hashPassword(authMode === "pin" ? pin : password);
        
        // Save User
        await db.execute(
          "INSERT OR REPLACE INTO user (id, display_name, password_hash, auth_mode) VALUES (?, ?, ?, ?)",
          [1, name, credHash, authMode]
        );

        // Hash security answers
        const hA1 = await hashSecurityAnswer(a1);
        const hA2 = await hashSecurityAnswer(a2);
        const hA3 = await hashSecurityAnswer(a3);

        // Save security questions sequentially to avoid multi-row binding driver bugs
        await db.execute("DELETE FROM security_questions");
        await db.execute(
          "INSERT INTO security_questions (question, answer_hash) VALUES (?, ?)",
          [q1, hA1]
        );
        await db.execute(
          "INSERT INTO security_questions (question, answer_hash) VALUES (?, ?)",
          [q2, hA2]
        );
        await db.execute(
          "INSERT INTO security_questions (question, answer_hash) VALUES (?, ?)",
          [q3, hA3]
        );

        // Save recovery code
        await db.execute("DELETE FROM recovery_codes");
        await db.execute(
          "INSERT INTO recovery_codes (code_hash) VALUES (?)",
          [hashedCode || ""]
        );

        // Save Theme
        await db.execute(
          "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
          ["theme", theme]
        );

        // Save Credential Length
        const credLen = authMode === "pin" ? pin.length.toString() : password.length.toString();
        await db.execute(
          "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
          ["pin_length", credLen]
        );

        onComplete(name);
      } catch (err: any) {
        console.error("Database save failed in Setup Wizard:", err);
        const errStr = typeof err === "object" ? JSON.stringify(err) : String(err);
        setErrorMsg(`Failed to save configuration: ${errStr}`);
      }
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-6 select-none bg-[rgba(10,10,10,0.95)]">
      <div className="w-full max-w-lg glass p-8 rounded-2xl flex flex-col gap-6 relative shadow-2xl border border-[rgba(255,255,255,0.06)]">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-[var(--divider)] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">Lumora Setup</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Let's configure your secure lock screen</p>
          </div>
          <span className="text-xs text-[var(--text-secondary)] uppercase tracking-wider font-semibold">
            Step {step} of 6
          </span>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl py-3 px-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 mr-2 flex-shrink-0 text-red-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Step 1: User Name */}
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-medium text-[var(--text-primary)]">What should we call you?</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              This display name will personalize greetings on your clock face.
            </p>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name (e.g. Saurabh)"
              className="w-full bg-[rgba(255,255,255,0.04)] border border-[var(--divider)] rounded-xl py-3 px-4 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-all"
            />
          </div>
        )}

        {/* Step 2: Auth Mode Choice */}
        {step === 2 && (
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-medium text-[var(--text-primary)]">Choose lock credential type</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Select between a quick numeric PIN or a secure text password.
            </p>
            <div className="grid grid-cols-2 gap-4 mt-2">
              <button
                type="button"
                onClick={() => setAuthMode("pin")}
                className={`flex flex-col items-center gap-3 p-5 rounded-2xl border text-center transition-all cursor-pointer ${
                  authMode === "pin"
                    ? "border-[var(--accent)] bg-[rgba(255,255,255,0.05)] shadow-lg scale-[1.02]"
                    : "border-[var(--divider)] hover:border-[rgba(255,255,255,0.15)] opacity-80"
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-[var(--accent)] mb-1">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                </svg>
                <span className="font-semibold text-sm text-[var(--text-primary)]">Numeric PIN</span>
                <span className="text-xs text-[var(--text-secondary)]">Quick 4-6 digit unlock</span>
              </button>

              <button
                type="button"
                onClick={() => setAuthMode("password")}
                className={`flex flex-col items-center gap-3 p-5 rounded-2xl border text-center transition-all cursor-pointer ${
                  authMode === "password"
                    ? "border-[var(--accent)] bg-[rgba(255,255,255,0.05)] shadow-lg scale-[1.02]"
                    : "border-[var(--divider)] hover:border-[rgba(255,255,255,0.15)] opacity-80"
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-[var(--accent)] mb-1">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.03 5.903L9 17.693a.75.75 0 01-.275.574l-1.243 1.243a.75.75 0 01-1.06 0l-1.25-1.25a.75.75 0 010-1.06l1.25-1.25a.75.75 0 111.06 1.06l-.193.193 1.243-1.243a.75.75 0 01.574-.275l1.642-1.642A6 6 0 1121.75 8.25z" />
                </svg>
                <span className="font-semibold text-sm text-[var(--text-primary)]">Password</span>
                <span className="text-xs text-[var(--text-secondary)]">Secure text password (8+ chars)</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Enter PIN/Password */}
        {step === 3 && (
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-medium text-[var(--text-primary)]">
              {authMode === "pin" ? "Create numeric PIN" : "Create secure password"}
            </h3>
            
            {authMode === "pin" ? (
              <div className="flex flex-col gap-2">
                <label className="text-xs text-[var(--text-secondary)] font-medium">Enter 4-12 digits</label>
                <input
                  type="password"
                  pattern="[0-9]*"
                  inputMode="numeric"
                  maxLength={12}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 12))}
                  placeholder="••••"
                  className="w-full text-center tracking-widest text-lg font-bold bg-[rgba(255,255,255,0.04)] border border-[var(--divider)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[var(--text-secondary)]">Password (4-12 characters)</label>
                  <input
                    type="password"
                    maxLength={12}
                    value={password}
                    onChange={(e) => setPassword(e.target.value.slice(0, 12))}
                    placeholder="Enter password"
                    className="w-full bg-[rgba(255,255,255,0.04)] border border-[var(--divider)] rounded-xl py-3 px-4 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[var(--text-secondary)]">Confirm Password</label>
                  <input
                    type="password"
                    maxLength={12}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value.slice(0, 12))}
                    placeholder="Confirm password"
                    className="w-full bg-[rgba(255,255,255,0.04)] border border-[var(--divider)] rounded-xl py-3 px-4 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 4: Security Questions */}
        {step === 4 && (
          <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">Recovery Security Questions</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed pb-2">
              If you forget your password, answer these three distinct questions to restore access.
            </p>

            <div className="flex flex-col gap-3">
              {/* Question 1 */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Question 1</label>
                <select
                  value={q1}
                  onChange={(e) => setQ1(e.target.value)}
                  className="w-full bg-black/60 border border-[var(--divider)] rounded-xl py-2 px-3 text-xs text-[var(--text-primary)] focus:outline-none"
                >
                  {QUESTIONS.map((q) => (
                    <option key={q} value={q} className="bg-neutral-900 text-xs">{q}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={a1}
                  onChange={(e) => setA1(e.target.value)}
                  placeholder="Your answer"
                  className="w-full bg-[rgba(255,255,255,0.04)] border border-[var(--divider)] rounded-xl py-2.5 px-3 text-xs text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              {/* Question 2 */}
              <div className="flex flex-col gap-1.5 mt-1">
                <label className="text-xs text-[var(--text-secondary)]">Question 2</label>
                <select
                  value={q2}
                  onChange={(e) => setQ2(e.target.value)}
                  className="w-full bg-black/60 border border-[var(--divider)] rounded-xl py-2 px-3 text-xs text-[var(--text-primary)] focus:outline-none"
                >
                  {QUESTIONS.map((q) => (
                    <option key={q} value={q} className="bg-neutral-900 text-xs">{q}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={a2}
                  onChange={(e) => setA2(e.target.value)}
                  placeholder="Your answer"
                  className="w-full bg-[rgba(255,255,255,0.04)] border border-[var(--divider)] rounded-xl py-2.5 px-3 text-xs text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              {/* Question 3 */}
              <div className="flex flex-col gap-1.5 mt-1">
                <label className="text-xs text-[var(--text-secondary)]">Question 3</label>
                <select
                  value={q3}
                  onChange={(e) => setQ3(e.target.value)}
                  className="w-full bg-black/60 border border-[var(--divider)] rounded-xl py-2 px-3 text-xs text-[var(--text-primary)] focus:outline-none"
                >
                  {QUESTIONS.map((q) => (
                    <option key={q} value={q} className="bg-neutral-900 text-xs">{q}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={a3}
                  onChange={(e) => setA3(e.target.value)}
                  placeholder="Your answer"
                  className="w-full bg-[rgba(255,255,255,0.04)] border border-[var(--divider)] rounded-xl py-2.5 px-3 text-xs text-[var(--text-primary)] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Recovery Code generation */}
        {step === 5 && (
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">Emergency Recovery Code</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Store this code in a secure location. If you forget your credentials and recovery questions, this is your last option.
            </p>
            <div className="bg-[rgba(255,255,255,0.05)] border border-[var(--divider)] rounded-2xl p-6 text-center shadow-inner">
              <span className="font-mono text-xl sm:text-2xl font-bold tracking-widest text-[var(--accent)] select-text">
                {plainCode}
              </span>
            </div>
            <label className="flex items-start gap-3 mt-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={savedRecoveryCode}
                onChange={(e) => setSavedRecoveryCode(e.target.checked)}
                className="mt-1 cursor-pointer accent-[var(--accent)]"
              />
              <span className="text-xs text-[var(--text-secondary)] leading-relaxed">
                I have written down or saved the recovery code in a secure folder.
              </span>
            </label>
          </div>
        )}

        {/* Step 6: Onboarding Theme */}
        {step === 6 && (
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">Select Theme Aesthetic</h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Choose the look for your clock faces.
            </p>
            <div className="grid grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1">
              {Object.values(THEMES).map((t) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => setTheme(t.name)}
                  className={`text-left text-xs p-3 rounded-xl border transition-all cursor-pointer ${
                    theme === t.name
                      ? "border-[var(--accent)] bg-[rgba(255,255,255,0.05)] font-semibold scale-[1.01]"
                      : "border-[var(--divider)] hover:border-[rgba(255,255,255,0.15)] opacity-80"
                  }`}
                >
                  <div className="font-semibold text-[var(--text-primary)]">{t.displayName}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between items-center mt-4 border-t border-[var(--divider)] pt-4">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="text-xs uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Back
            </button>
          ) : (
            <button
              onClick={onCancel}
              className="text-xs uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
          )}

          <button
            onClick={handleNext}
            className="bg-[var(--accent)] text-[var(--bg)] text-xs uppercase tracking-widest font-semibold py-2.5 px-6 rounded-xl hover:opacity-90 transition-all cursor-pointer"
          >
            {step === 6 ? "Finish" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
};
