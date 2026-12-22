import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';
import type { Housing, Settings } from '../../models/housing';
import { migrate } from './migrations';

const defaults: Settings = { region: '', housingTypes: [], theme: 'system' };
let connection: Promise<SQLite.SQLiteDatabase> | undefined;
async function db() {
  if (!connection) connection = SQLite.openDatabaseAsync('housing.db').then(async (database) => {
    await database.execAsync('PRAGMA journal_mode = WAL;');
    await migrate(Platform.OS === 'web' ? {
      execAsync: sql => database.execAsync(sql),
      getFirstAsync: sql => database.getFirstAsync(sql),
      withExclusiveTransactionAsync: task => database.withTransactionAsync(() => task(database)),
    } : database);
    return database;
  }).catch((error) => { connection = undefined; throw error; });
  return connection;
}
export async function getSettings(): Promise<Settings> {
  const row = await (await db()).getFirstAsync<{value: string}>('SELECT value FROM settings WHERE id=1');
  if (!row) return defaults;
  return { ...defaults, ...JSON.parse(row.value) };
}
export async function saveSettings(settings: Settings) {
  await (await db()).runAsync('INSERT OR REPLACE INTO settings(id,value) VALUES(1,?)', JSON.stringify(settings));
}
export async function getFavorites(): Promise<Housing[]> {
  const rows = await (await db()).getAllAsync<{value: string}>('SELECT value FROM favorites ORDER BY saved_at DESC');
  return rows.map((row) => JSON.parse(row.value) as Housing);
}
export async function saveFavorite(housing: Housing) {
  await (await db()).runAsync('INSERT OR REPLACE INTO favorites(id,value,saved_at) VALUES(?,?,?)', housing.id, JSON.stringify(housing), Date.now());
}
export async function updateFavoriteIfPresent(housing: Housing): Promise<boolean> {
  const result = await (await db()).runAsync('UPDATE favorites SET value=? WHERE id=?', JSON.stringify(housing), housing.id);
  return result.changes > 0;
}
export async function deleteFavorite(id: string) { await (await db()).runAsync('DELETE FROM favorites WHERE id=?', id); }
export async function addRecent(housing: Housing) {
  const database = await db();
  await database.runAsync('INSERT OR REPLACE INTO recent(id,value,viewed_at) VALUES(?,?,?)', housing.id, JSON.stringify(housing), Date.now());
  await database.runAsync('DELETE FROM recent WHERE id NOT IN (SELECT id FROM recent ORDER BY viewed_at DESC LIMIT 30)');
}
export async function getRecent(): Promise<Housing[]> {
  const rows = await (await db()).getAllAsync<{value: string}>('SELECT value FROM recent ORDER BY viewed_at DESC');
  return rows.map((row) => JSON.parse(row.value) as Housing);
}
export async function clearRecent() { await (await db()).runAsync('DELETE FROM recent'); }
export async function readCache<T>(key: string): Promise<T | undefined> {
  const row = await (await db()).getFirstAsync<{value: string}>('SELECT value FROM cache WHERE key=? AND expires_at>?', key, Date.now());
  return row ? JSON.parse(row.value) as T : undefined;
}
export async function writeCache(key: string, value: unknown, ttlMs: number) {
  const database = await db();
  await database.runAsync('DELETE FROM cache WHERE expires_at<=?', Date.now());
  await database.runAsync('INSERT OR REPLACE INTO cache(key,value,expires_at) VALUES(?,?,?)', key, JSON.stringify(value), Date.now()+ttlMs);
  await database.runAsync('DELETE FROM cache WHERE key NOT IN (SELECT key FROM cache ORDER BY expires_at DESC LIMIT 100)');
}
