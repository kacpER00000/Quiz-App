import * as SQLite from 'expo-sqlite';
import { TestSummary } from '../data/tests';
import { Task } from '../data/tasks';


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