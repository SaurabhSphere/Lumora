import { invoke } from "@tauri-apps/api/core";

export const hashPassword = async (password: string): Promise<string> => {
  return invoke<string>("rust_hash_password", { password });
};

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return invoke<boolean>("rust_verify_password", { password, hash });
};

export const hashSecurityAnswer = async (answer: string): Promise<string> => {
  return invoke<string>("rust_hash_security_answer", { answer });
};

export const verifySecurityAnswer = async (answer: string, hash: string): Promise<boolean> => {
  return invoke<boolean>("rust_verify_security_answer", { answer, hash });
};

export const generateRecoveryCode = async (): Promise<[string, string]> => {
  return invoke<[string, string]>("rust_generate_recovery_code");
};

export const verifyRecoveryCode = async (code: string, hashedCode: string): Promise<boolean> => {
  return invoke<boolean>("rust_verify_recovery_code", { code, hashedCode });
};
