import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { migrate, type MigrationDatabase } from '../src/services/storage/migrations';
function adapter(database: DatabaseSync, failOn = ''): MigrationDatabase {
  const db: MigrationDatabase = {
    async execAsync(sql) { if (failOn && sql.includes(failOn)) throw new Error('injected failure'); database.exec(sql); },
    async getFirstAsync<T>(sql: string) { return (database.prepare(sql).get() as T | undefined) ?? null; },
    async withExclusiveTransactionAsync(task) { database.exec('BEGIN EXCLUSIVE'); try { await task(db); database.exec('COMMIT'); } catch (error) { database.exec('ROLLBACK'); throw error; } },
  };
  return db;
}
test('initial migration creates version 1, preserves data on reopening', async () => {
  const database = new DatabaseSync(':memory:');
  try {
    await migrate(adapter(database));
    database.exec("INSERT INTO favorites VALUES('saved','{}',1)");
    await migrate(adapter(database));
    assert.equal(database.prepare('PRAGMA user_version').get()?.user_version,1);
    assert.equal(database.prepare('SELECT COUNT(*) AS n FROM favorites').get()?.n,1);
  } finally { database.close(); }
});
test('failure rolls back schema and version, newer schema is not modified',async()=>{
  const database = new DatabaseSync(':memory:');
  try {
    await assert.rejects(migrate(adapter(database, 'CREATE TABLE')), /injected/);
    assert.equal(database.prepare('PRAGMA user_version').get()?.user_version,0);
    database.exec('PRAGMA user_version=2');
    await assert.rejects(migrate(adapter(database)), /newer/);
    assert.equal(database.prepare('PRAGMA user_version').get()?.user_version,2);
  } finally {database.close();}
});
