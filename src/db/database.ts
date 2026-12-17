import * as SQLite from 'expo-sqlite';
import { TestSummary } from '../data/tests';
import { Task } from '../data/tasks';
import { Result } from '../data/results';
import { toResultList, toTaskList, toTestList } from '../api/adapters';


export const initDatabase = async (db: SQLite.SQLiteDatabase): Promise<void> => {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS tests (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      numberOfTasks INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tasks (
      testId TEXT PRIMARY KEY NOT NULL,
      payload TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS results (
      id TEXT PRIMARY KEY NOT NULL,
      nick TEXT NOT NULL,
      score INTEGER NOT NULL,
      total INTEGER NOT NULL,
      type TEXT NOT NULL,
      createdOn TEXT NOT NULL
    );
  `);
};

export const saveTestsToCache = async (db: SQLite.SQLiteDatabase, tests: TestSummary[]): Promise<void> => {
    await db.withTransactionAsync(async () => {
        await db.execAsync('DELETE FROM tests');
        for(const test of tests){
            await db.runAsync('INSERT INTO tests (id,name,description,numberOfTasks) ' +
                'VALUES (?, ?, ?, ?)',
                test.id, test.name, test.description, test.numberOfTasks
            )
        }
    })
}

export const loadTests = async (db: SQLite.SQLiteDatabase): Promise<TestSummary[]> => {
    const rawTests = await db.getAllAsync('SELECT * FROM tests');
    return toTestList(rawTests);
}

export const readMeta = async (db: SQLite.SQLiteDatabase, key: string): Promise<string | null> => {
    const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM meta WHERE key = ?', key);
    return row ? row.value : null;
}

export const writeMeta = async (db: SQLite.SQLiteDatabase, key: string, value: string): Promise<void> => {
    await db.runAsync(
        'INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)',
        key, value
    );
}

export const saveTasksToCache = async (
  db: SQLite.SQLiteDatabase,
  entries: { testId: string; tasks: Task[] }[]
): Promise<void> => {
  await db.withTransactionAsync(async () => {
    await db.execAsync('DELETE FROM tasks');
    for (const entry of entries) {
      await db.runAsync(
        'INSERT INTO tasks (testId, payload) VALUES (?, ?)',
        entry.testId,
        JSON.stringify(entry.tasks)
      );
    }
  });
};

export const loadTasks = async (db: SQLite.SQLiteDatabase, testId: string): Promise<Task[]> => {
  const row = await db.getFirstAsync<{ payload: string }>('SELECT payload FROM tasks WHERE testId = ?', testId);
  if (!row) return [];
  const parsed: unknown = JSON.parse(row.payload);
  return Array.isArray(parsed) ? toTaskList(parsed) : [];
}

export const saveResultsToCache = async (db: SQLite.SQLiteDatabase, results: Result[]): Promise<void> => {
  await db.withTransactionAsync(async () => {
    for (const result of results) {
      await db.runAsync(
        'INSERT OR REPLACE INTO results (id, nick, score, total, type, createdOn) VALUES (?, ?, ?, ?, ?, ?)',
        result.id,
        result.nick,
        result.score,
        result.total,
        result.type,
        result.createdOn
      );
    }
  });
};

export const saveResultToCache = async (db: SQLite.SQLiteDatabase, result: Result): Promise<void> => {
  await db.runAsync(
    'INSERT OR REPLACE INTO results (id, nick, score, total, type, createdOn) VALUES (?, ?, ?, ?, ?, ?)',
    result.id,
    result.nick,
    result.score,
    result.total,
    result.type,
    result.createdOn
  );
};

export const loadResults = async (db: SQLite.SQLiteDatabase): Promise<Result[]> => {
  const rawResults = await db.getAllAsync('SELECT * FROM results ORDER BY createdOn DESC');
  return toResultList(rawResults);
};