import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { Sequelize } from 'sequelize';
import nodeSqliteAdapter, { isNodeSqliteAvailable } from './nodeSqliteAdapter.js';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '../..');

let cachedSqliteModule = null;

function getSqliteDialectModule() {
  if (cachedSqliteModule) return cachedSqliteModule;
  try {
    cachedSqliteModule = require('sqlite3');
    return cachedSqliteModule;
  } catch {
    // Fallback to Node's built-in SQLite engine when native sqlite3 is not installed
    // or cannot load on hosts without matching build tools / glibc.
    if (isNodeSqliteAvailable()) {
      cachedSqliteModule = nodeSqliteAdapter;
      return cachedSqliteModule;
    }
    throw new Error(
      "No SQLite driver available. Use Node.js v22.18+ (or v24 LTS) for built-in SQLite, or run 'npm install sqlite3'."
    );
  }
}

export function createSequelizeInstance(overrideStorage = null) {
  const dialect = process.env.DB_DIALECT === 'mysql' ? 'mysql' : 'sqlite';

  if (dialect === 'mysql') {
    return new Sequelize(
      process.env.DB_NAME || 'packwise',
      process.env.DB_USER || 'root',
      process.env.DB_PASSWORD || '',
      {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 3306,
        dialect: 'mysql',
        logging: false,
      }
    );
  }

  const rawStorage = overrideStorage || process.env.DB_STORAGE || './data/packwise.sqlite';
  const storagePath = rawStorage === ':memory:'
    ? ':memory:'
    : path.isAbsolute(rawStorage)
      ? rawStorage
      : path.resolve(PROJECT_ROOT, rawStorage);

  if (storagePath !== ':memory:') {
    const dir = path.dirname(storagePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  return new Sequelize({
    dialect: 'sqlite',
    dialectModule: getSqliteDialectModule(),
    storage: storagePath,
    logging: false,
  });
}

export const sequelize = createSequelizeInstance();
