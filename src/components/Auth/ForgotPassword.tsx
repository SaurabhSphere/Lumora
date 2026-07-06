import React, { useState, useEffect } from "react";
import { getDb } from "../../utils/db";
import { verifySecurityAnswer, verifyRecoveryCode, hashPassword } from "../../utils/authService";

interface ForgotPasswordProps {
  onSuccess: () => void;
  onCancel: () => void;
}

interface QuestionRow {
  question: string;
  answer_hash: string;
}

export const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onSuccess, onCancel }) => {
  const [mode, setMode] = useState<"questions" | "code" | "reset">("questions");
  
  // Security Questions verify
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [a1, setA1] = useState("");
  const [a2, setA2] = useState("");
  const [a3, setA3] = useState("");
  
  // Recovery Code verify
  const [recoveryCodeInput, setRecoveryCodeInput] = useState("");
  const [savedHashedCode, setSavedHashedCode] = useState("");

  // Reset Credentials
  const [authMode, setAuthMode] = useState<"pin" | "password">("pin");
  const [newPin, setNewPin] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");

  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Load questions and recovery code hashes from SQLite on mount
  useEffect(() => {
    const loadRecoveryData = async () => {
      try {
        const db = await getDb();
        
        // Load questions
        const qRows = await db.select<QuestionRow[]>(
          "SELECT question, answer_hash FROM security_questions ORDER BY id ASC"
        );
        setQuestions(qRows);

        // Load recovery code
        const codeRows = await db.select<{ code_hash: string }[]>(
          "SELECT code_hash FROM recovery_codes LIMIT 1"
        );
        if (codeRows.length > 0) {
          setSavedHashedCode(codeRows[0].code_hash);
        }
      } catch (err) {
        setErrorMsg("Failed to load recovery details from database.");
      }
    };
    loadRecoveryData();
  }, []);

  const handleVerifyQuestions = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    if (questions.length < 3) {
      setErrorMsg("Questions data incomplete.");
      setLoading(false);
      return;
    }

    try {
      const v1 = await verifySecurityAnswer(a1, questions[0].answer_hash);
      const v2 = await verifySecurityAnswer(a2, questions[1].answer_hash);
      const v3 = await verifySecurityAnswer(a3, questions[2].answer_hash);

      if (v1 && v2 && v3) {
        setMode("reset");
      } else {
        setErrorMsg("One or more answers are incorrect.");
      }
    } catch (err) {
      setErrorMsg("Verification process failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    if (!savedHashedCode) {
      setErrorMsg("No recovery code configured.");
      setLoading(false);
      return;
    }

    try {
      const isValid = await verifyRecoveryCode(recoveryCodeInput, savedHashedCode);
      if (isValid) {
        setMode("reset");
      } else {
        setErrorMsg("Incorrect recovery code.");
      }
    } catch (err) {
      setErrorMsg("Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    if (authMode === "pin") {
      if (newPin.length < 4) {
        setErrorMsg("PIN must be at least 4 digits.");
        setLoading(false);
        return;
      }
    } else {
      if (newPassword.length < 8) {
        setErrorMsg("Password must be at least 8 characters.");
        setLoading(false);
        return;
      }
      if (newPassword !== newPasswordConfirm) {
        setErrorMsg("Passwords do not match.");
        setLoading(false);
        return;
      }
    }

    try {
      const db = await getDb();
      const newCred = authMode === "pin" ? newPin : newPassword;
      const hashed = await hashPassword(newCred);

      // Update in DB
      await db.execute(
        "UPDATE user SET password_hash = ?, auth_mode = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1",
        [hashed, authMode]
      );
      
      onSuccess();
    } catch (err) {
      setErrorMsg("Failed to update credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md glass p-8 rounded-2xl flex flex-col gap-5 border border-[rgba(255,255,255,0.06)] animate-fade-in">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-[var(--divider)] pb-3">
        <h3 className="text-base font-bold text-[var(--text-primary)]">Password Recovery</h3>
        <button 
          onClick={onCancel}
          className="text-xs uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          Cancel
        </button>
      </div>

      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl py-2.5 px-3.5 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 mr-2 flex-shrink-0 text-red-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Mode 1: Security Questions */}
      {mode === "questions" && (
        <form onSubmit={handleVerifyQuestions} className="flex flex-col gap-4">
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Answer the security questions configured during setup to verify your identity.
          </p>

          {questions.length >= 3 ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">{questions[0].question}</label>
                <input
                  type="text"
                  value={a1}
                  onChange={(e) => setA1(e.target.value)}
                  className="w-full bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-2 px-3 text-xs text-[var(--text-primary)] focus:outline-none"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">{questions[1].question}</label>
                <input
                  type="text"
                  value={a2}
                  onChange={(e) => setA2(e.target.value)}
                  className="w-full bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-2 px-3 text-xs text-[var(--text-primary)] focus:outline-none"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">{questions[2].question}</label>
                <input
                  type="text"
                  value={a3}
                  onChange={(e) => setA3(e.target.value)}
                  className="w-full bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-2 px-3 text-xs text-[var(--text-primary)] focus:outline-none"
                  required
                />
              </div>
            </div>
          ) : (
            <p className="text-xs text-yellow-400">Loading security questions...</p>
          )}

          <button
            type="submit"
            disabled={loading || questions.length < 3}
            className="w-full bg-[var(--accent)] text-[var(--bg)] text-xs uppercase tracking-widest font-semibold py-2.5 rounded-xl hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify Answers"}
          </button>

          <button
            type="button"
            onClick={() => setMode("code")}
            className="text-[10px] uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer text-center mt-1"
          >
            Use Recovery Code
          </button>
        </form>
      )}

      {/* Mode 2: Recovery Code */}
      {mode === "code" && (
        <form onSubmit={handleVerifyCode} className="flex flex-col gap-4">
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Enter the 16-character alphanumeric code generated during setup (e.g. FQLK-9D32-XM71-PQ84).
          </p>

          <input
            type="text"
            value={recoveryCodeInput}
            onChange={(e) => setRecoveryCodeInput(e.target.value.toUpperCase())}
            placeholder="FQLK-9D32-XM71-PQ84"
            className="w-full text-center tracking-widest font-mono bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-3 px-4 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--accent)] text-[var(--bg)] text-xs uppercase tracking-widest font-semibold py-2.5 rounded-xl hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify Code"}
          </button>

          <button
            type="button"
            onClick={() => setMode("questions")}
            className="text-[10px] uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer text-center mt-1"
          >
            Use Security Questions
          </button>
        </form>
      )}

      {/* Mode 3: Reset Credentials */}
      {mode === "reset" && (
        <form onSubmit={handleReset} className="flex flex-col gap-4">
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">Reset Credentials</h4>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Your identity has been verified. Create a new PIN or password below to update access.
          </p>

          <div className="flex gap-2 border-b border-[var(--divider)] pb-3">
            <button
              type="button"
              onClick={() => setAuthMode("pin")}
              className={`flex-1 text-center py-2 text-xs rounded-lg transition-all cursor-pointer ${
                authMode === "pin" ? "bg-[var(--accent)] text-[var(--bg)] font-semibold" : "text-[var(--text-secondary)]"
              }`}
            >
              PIN
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("password")}
              className={`flex-1 text-center py-2 text-xs rounded-lg transition-all cursor-pointer ${
                authMode === "password" ? "bg-[var(--accent)] text-[var(--bg)] font-semibold" : "text-[var(--text-secondary)]"
              }`}
            >
              Password
            </button>
          </div>

          {authMode === "pin" ? (
            <div className="flex flex-col gap-2">
              <label className="text-[10px] text-[var(--text-secondary)] uppercase">New Numeric PIN (4-6 digits)</label>
              <input
                type="password"
                pattern="[0-9]*"
                inputMode="numeric"
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
                placeholder="••••"
                className="w-full text-center tracking-widest bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-3 px-4 font-bold text-[var(--text-primary)]"
                required
              />
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-[var(--text-secondary)] uppercase">New Password (min 8 chars)</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-2 px-3 text-xs text-[var(--text-primary)]"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-[var(--text-secondary)] uppercase">Confirm New Password</label>
                <input
                  type="password"
                  value={newPasswordConfirm}
                  onChange={(e) => setNewPasswordConfirm(e.target.value)}
                  className="w-full bg-[rgba(255,255,255,0.03)] border border-[var(--divider)] rounded-xl py-2 px-3 text-xs text-[var(--text-primary)]"
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--accent)] text-[var(--bg)] text-xs uppercase tracking-widest font-semibold py-2.5 rounded-xl hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
          >
            {loading ? "Saving..." : "Update & Unlock"}
          </button>
        </form>
      )}
    </div>
  );
};
