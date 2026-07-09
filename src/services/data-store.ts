import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import type { Database } from '@/types';
import { seedDatabase } from '@/data/seed';

const DATA_DIR = join(process.cwd(), 'data');
const DB_FILE = join(DATA_DIR, 'db.json');

let cache: Database | null = null;

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getDatabase(): Database {
  if (cache) return cache;
  ensureDataDir();
  if (!existsSync(DB_FILE)) {
    cache = seedDatabase();
    writeFileSync(DB_FILE, JSON.stringify(cache, null, 2));
    return cache;
  }
  cache = JSON.parse(readFileSync(DB_FILE, 'utf-8')) as Database;
  return cache;
}

export function saveDatabase(db: Database): void {
  ensureDataDir();
  cache = db;
  writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

export function resetDatabase(): Database {
  cache = seedDatabase();
  saveDatabase(cache);
  return cache;
}
