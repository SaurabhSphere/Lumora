import Database from "@tauri-apps/plugin-sql";

let dbInstance: Database | null = null;

export const getDb = async (): Promise<Database> => {
  if (dbInstance) return dbInstance;
  
  try {
    dbInstance = await Database.load("sqlite:lumora.db");
    await initSchema(dbInstance);
  } catch (err) {
    console.error("Failed to load SQLite database, using mock memory storage", err);
    throw err;
  }
  
  return dbInstance;
};

const initSchema = async (db: Database) => {
  // Create user credentials table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS user (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      auth_mode TEXT DEFAULT 'pin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create security questions table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS security_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer_hash TEXT NOT NULL
    );
  `);

  // Create recovery codes table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS recovery_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code_hash TEXT NOT NULL,
      used INTEGER DEFAULT 0
    );
  `);

  // Create settings table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);
};

export const getSetting = async (key: string, defaultValue: string): Promise<string> => {
  try {
    const db = await getDb();
    const rows = await db.select<{ value: string }[]>(
      "SELECT value FROM settings WHERE key = ?",
      [key]
    );
    if (rows && rows.length > 0) {
      return rows[0].value;
    }
  } catch (err) {
    console.error(`Failed to get setting ${key}`, err);
  }
  return defaultValue;
};

export const setSetting = async (key: string, value: string): Promise<void> => {
  try {
    const db = await getDb();
    await db.execute(
      "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
      [key, value]
    );
  } catch (err) {
    console.error(`Failed to set setting ${key}`, err);
  }
};
