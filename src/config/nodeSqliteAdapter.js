/**
 * Lightweight sqlite3-compatible dialectModule adapter backed by Node 22's
 * built-in `node:sqlite` (DatabaseSync). Used automatically when the native
 * `sqlite3` prebuilt binary cannot load on an older glibc host.
 */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let cachedDatabaseSync = null;
let loadAttempted = false;
let loadError = null;

function getDatabaseSync() {
  if (!loadAttempted) {
    loadAttempted = true;
    try {
      const mod = require('node:sqlite');
      cachedDatabaseSync = mod?.DatabaseSync ?? null;
      if (!cachedDatabaseSync) {
        loadError = new Error('node:sqlite did not export DatabaseSync');
      }
    } catch (err) {
      loadError = err;
    }
  }
  if (!cachedDatabaseSync) {
    throw loadError || new Error('node:sqlite is not available in this Node.js runtime');
  }
  return cachedDatabaseSync;
}

export function isNodeSqliteAvailable() {
  try {
    getDatabaseSync();
    return true;
  } catch {
    return false;
  }
}

const OPEN_READONLY = 1;
const OPEN_READWRITE = 2;
const OPEN_CREATE = 4;

function normalizeValue(val) {
  if (val === undefined || val === null) return null;
  if (typeof val === 'boolean') return val ? 1 : 0;
  if (val instanceof Date) return val.toISOString();
  if (typeof val === 'number' || typeof val === 'bigint' || typeof val === 'string') return val;
  if (val instanceof Uint8Array || Buffer.isBuffer(val)) return val;
  return String(val);
}

function normalizeParams(params) {
  if (params === undefined || params === null) return [];
  if (Array.isArray(params)) return params.map(normalizeValue);
  if (typeof params === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(params)) {
      out[k] = normalizeValue(v);
    }
    return [out];
  }
  return [normalizeValue(params)];
}

function parseArgs(params, cb) {
  if (typeof params === 'function') {
    return { params: [], cb: params };
  }
  return { params, cb: typeof cb === 'function' ? cb : () => {} };
}

class Database {
  constructor(filename, mode, callback) {
    let actualMode = mode;
    let cb = callback;
    if (typeof mode === 'function') {
      cb = mode;
      actualMode = OPEN_READWRITE | OPEN_CREATE;
    }
    this._queue = Promise.resolve();
    this._closed = false;
    try {
      const DatabaseSync = getDatabaseSync();
      const readOnly = actualMode === OPEN_READONLY;
      this._db = new DatabaseSync(filename || ':memory:', { readOnly });
      if (typeof cb === 'function') queueMicrotask(() => cb(null));
    } catch (err) {
      if (typeof cb === 'function') queueMicrotask(() => cb(err));
      else throw err;
    }
  }

  configure(option, value) {
    if (option === 'busyTimeout' && Number.isFinite(Number(value)) && this._db && !this._closed) {
      try {
        this._db.exec(`PRAGMA busy_timeout = ${Math.max(0, Math.round(Number(value)))};`);
      } catch {
        // Ignore if unsupported
      }
    }
  }

  serialize(fn) {
    if (typeof fn === 'function') {
      this._queue = this._queue.then(() => fn()).catch(() => {});
    }
  }

  run(sql, rawParams, rawCb) {
    const { params, cb } = parseArgs(rawParams, rawCb);
    queueMicrotask(() => {
      try {
        const bound = normalizeParams(params);
        if (bound.length === 0 && sql.trim().includes(';') && !sql.trim().endsWith(';')) {
          this._db.exec(sql);
          cb.call({ lastID: 0, changes: 0 }, null);
          return;
        }
        const stmt = this._db.prepare(sql);
        const info = stmt.run(...bound);
        cb.call({
          lastID: Number(info?.lastInsertRowid ?? 0),
          changes: Number(info?.changes ?? 0),
        }, null);
      } catch (err) {
        cb.call({ lastID: 0, changes: 0 }, err);
      }
    });
    return this;
  }

  all(sql, rawParams, rawCb) {
    const { params, cb } = parseArgs(rawParams, rawCb);
    queueMicrotask(() => {
      try {
        const stmt = this._db.prepare(sql);
        const rows = stmt.all(...normalizeParams(params)).map((r) => ({ ...r }));
        cb.call({}, null, rows);
      } catch (err) {
        cb.call({}, err);
      }
    });
    return this;
  }

  get(sql, rawParams, rawCb) {
    const { params, cb } = parseArgs(rawParams, rawCb);
    queueMicrotask(() => {
      try {
        const stmt = this._db.prepare(sql);
        const row = stmt.get(...normalizeParams(params));
        cb.call({}, null, row ? { ...row } : undefined);
      } catch (err) {
        cb.call({}, err);
      }
    });
    return this;
  }

  exec(sql, cb) {
    queueMicrotask(() => {
      try {
        this._db.exec(sql);
        if (typeof cb === 'function') cb.call({}, null);
      } catch (err) {
        if (typeof cb === 'function') cb.call({}, err);
      }
    });
    return this;
  }

  close(cb) {
    queueMicrotask(() => {
      try {
        if (this._db && !this._closed) {
          this._closed = true;
          this._db.close();
        }
        if (typeof cb === 'function') cb(null);
      } catch (err) {
        if (typeof cb === 'function') cb(err);
      }
    });
  }
}

const adapter = {
  OPEN_READONLY,
  OPEN_READWRITE,
  OPEN_CREATE,
  Database,
  verbose() {
    return adapter;
  },
};

export default adapter;
