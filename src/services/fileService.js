import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '../..');

function resolveProjectDir(envValue, fallback) {
  const raw = envValue || fallback;
  return path.isAbsolute(raw) ? raw : path.resolve(PROJECT_ROOT, raw);
}

export const DATA_DIR = resolveProjectDir(process.env.PACKWISE_DATA_DIR, './data');
export const REPORTS_DIR = resolveProjectDir(process.env.PACKWISE_REPORTS_DIR, './reports');
export const CONFIG_PATH = path.join(DATA_DIR, 'config.json');

const SAFE_FILENAME_RE = /^[a-zA-Z0-9._-]+$/;

async function ensureDirs() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(REPORTS_DIR, { recursive: true });
}

function resolveSafeReportPath(filename) {
  if (typeof filename !== 'string' || !SAFE_FILENAME_RE.test(filename)) {
    throw new Error('Invalid report filename');
  }
  const resolved = path.resolve(REPORTS_DIR, filename);
  if (!resolved.startsWith(REPORTS_DIR + path.sep)) {
    throw new Error('Access outside reports directory is forbidden');
  }
  return resolved;
}

export async function readConfig() {
  try {
    await ensureDirs();
    const raw = await fs.readFile(CONFIG_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      const fallback = {
        appName: 'PackWise: The Packing Depot',
        version: '1.0.0',
        startingCurrency: 475,
        baseStorageCapacity: 30,
        autoExportReports: true,
        difficultyMultiplier: 1.0,
        defaultAlgorithm: 'BFD',
      };
      await saveConfig(fallback);
      return fallback;
    }
    throw err;
  }
}

export async function saveConfig(nextConfig) {
  await ensureDirs();
  const payload = JSON.stringify(nextConfig, null, 2);
  await fs.writeFile(CONFIG_PATH, payload, 'utf8');
  return nextConfig;
}

export async function writePackingReport(reportData) {
  await ensureDirs();
  const code = String(reportData.orderCode || 'order').replace(/[^a-zA-Z0-9_-]/g, '');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const filename = `order-${code}-${stamp}.json`;
  const target = resolveSafeReportPath(filename);
  await fs.writeFile(target, JSON.stringify(reportData, null, 2), 'utf8');
  return { filename, path: target };
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportOrderHistory(orders, format = 'json') {
  await ensureDirs();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

  if (format === 'csv') {
    const header = [
      'OrderID',
      'OrderCode',
      'Customer',
      'Rarity',
      'Mode',
      'Status',
      'BoxUsed',
      'SpaceUtilizationPct',
      'WastedSpace',
      'MaterialCost',
      'Score',
      'Stars',
      'Safe',
      'Algorithm',
      'Earnings',
      'CompletionTimeSec',
    ];
    const rows = orders.map((o) => {
      const r = o.packingResult || {};
      return [
        o.id,
        o.orderCode,
        o.customerName,
        o.customerType,
        o.gameMode,
        o.orderStatus,
        o.boxUsed || '',
        r.spaceUtilization ?? '',
        r.wastedSpace ?? '',
        r.materialCost ?? '',
        r.performanceScore ?? '',
        r.starRating ?? '',
        r.isSafe ?? '',
        r.algorithmUsed ?? '',
        o.totalEarnings,
        o.completionTime,
      ].map(escapeCsvCell).join(',');
    });
    const content = [header.join(','), ...rows].join('\n');
    const filename = `history-export-${stamp}.csv`;
    const target = resolveSafeReportPath(filename);
    await fs.writeFile(target, content, 'utf8');
    return { filename, content, mime: 'text/csv; charset=utf-8' };
  }

  const content = JSON.stringify({ exportedAt: new Date().toISOString(), count: orders.length, orders }, null, 2);
  const filename = `history-export-${stamp}.json`;
  const target = resolveSafeReportPath(filename);
  await fs.writeFile(target, content, 'utf8');
  return { filename, content, mime: 'application/json; charset=utf-8' };
}

export async function saveSimulationSummary(summary) {
  await ensureDirs();
  const target = resolveSafeReportPath('simulation-summary.json');
  const payload = { updatedAt: new Date().toISOString(), ...summary };
  await fs.writeFile(target, JSON.stringify(payload, null, 2), 'utf8');
  return { filename: 'simulation-summary.json', payload };
}

export async function listReports() {
  try {
    await ensureDirs();
    const names = await fs.readdir(REPORTS_DIR);
    const items = [];
    for (const name of names) {
      if (!SAFE_FILENAME_RE.test(name)) continue;
      if (!name.endsWith('.json') && !name.endsWith('.csv')) continue;
      const full = resolveSafeReportPath(name);
      const stat = await fs.stat(full);
      if (stat.isFile()) {
        items.push({
          filename: name,
          sizeBytes: stat.size,
          updatedAt: stat.mtime.toISOString(),
          format: name.endsWith('.csv') ? 'CSV' : 'JSON',
        });
      }
    }
    return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 30);
  } catch {
    return [];
  }
}

export async function readReportFile(filename) {
  const target = resolveSafeReportPath(filename);
  const content = await fs.readFile(target, 'utf8');
  const mime = filename.endsWith('.csv') ? 'text/csv; charset=utf-8' : 'application/json; charset=utf-8';
  return { filename, content, mime };
}
