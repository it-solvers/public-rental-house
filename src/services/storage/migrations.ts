/** A deliberately small adapter makes migration policy testable without React Native. */
export interface MigrationDatabase {
  execAsync(sql: string): Promise<void>;
  getFirstAsync<T>(sql: string): Promise<T | null>;
  withExclusiveTransactionAsync(task: (transaction: MigrationDatabase) => Promise<void>): Promise<void>;
}
const CURRENT_VERSION = 1;
const MIGRATIONS: Record<number, string> = {
  1: `CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY CHECK(id=1), value TEXT NOT NULL);
     CREATE TABLE IF NOT EXISTS favorites (id TEXT PRIMARY KEY, value TEXT NOT NULL, saved_at INTEGER NOT NULL);
     CREATE TABLE IF NOT EXISTS recent (id TEXT PRIMARY KEY, value TEXT NOT NULL, viewed_at INTEGER NOT NULL);
     CREATE TABLE IF NOT EXISTS cache (key TEXT PRIMARY KEY, value TEXT NOT NULL, expires_at INTEGER NOT NULL);`,
};
export async function migrate(database: MigrationDatabase): Promise<void> {
  await database.withExclusiveTransactionAsync(async transaction => {
    const version = (await transaction.getFirstAsync<{user_version:number}>('PRAGMA user_version'))?.user_version;
    if (typeof version !== 'number' || !Number.isInteger(version) || version < 0) throw new Error('DB schema version could not be read');
    if (version > CURRENT_VERSION) throw new Error('DB schema is newer than this app');
    for (let next = version + 1; next <= CURRENT_VERSION; next++) {
      const sql = MIGRATIONS[next];
      if (!sql) throw new Error(`Missing migration ${next}`);
      await transaction.execAsync(sql);
      await transaction.execAsync(`PRAGMA user_version = ${next}`);
    }
  });
}
