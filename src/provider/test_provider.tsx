import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { TestSummary } from "../data/tests";
import { request } from "../api/client";
import { parseLastSync, toTasks, toTestList } from "../api/adapters";
import { useSQLiteContext } from "expo-sqlite";
import { loadTests, readMeta, saveTasksToCache, saveTestsToCache, writeMeta } from "../db/database";
import { isStale } from "../db/freshness";

type TestsProviderType = {
    tests: TestSummary[] | undefined;
    loading: boolean;
    error: string | null;
    reload: () => void;
    findTest: (testId: string) => TestSummary | undefined;
}

const LAST_SYNC = "last_sync";

const TestsContext = createContext<TestsProviderType | undefined>(undefined);

export const TestsProvider = ({children}: {children: ReactNode}) => {
    const db = useSQLiteContext();
    const [tests, setTests] = useState<TestSummary[] | undefined>(undefined);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const getTests = useCallback(async (force = false): Promise<TestSummary[]> => {
        setLoading(true);
        setError(null);

        const stored = await loadTests(db);
        const lastSync = parseLastSync(await readMeta(db, LAST_SYNC));

        if (!force && !isStale(lastSync, new Date()) && stored.length > 0) {
            setTests(stored);
            setLoading(false);
            return stored;
        }

        try {
            const testsResponse = await request(`${process.env.EXPO_PUBLIC_API_URL}/tests`);
            const fresh = toTestList(await testsResponse.json());

            await saveTestsToCache(db, fresh);
            const tasks = await Promise.all(
                fresh.map(async test => {
                    const tasksRequest = await request(`${process.env.EXPO_PUBLIC_API_URL}/test/${test.id}`);
                    const rawTasks = await tasksRequest.json();
                    return { testId: test.id, tasks: toTasks(rawTasks) };
                })
            );
            await saveTasksToCache(db, tasks);
            await writeMeta(db, LAST_SYNC, new Date().toISOString());
            setTests(fresh);
            return fresh;
        } catch (caught) {
            console.warn(caught);
            if (stored.length > 0) {
                setTests(stored);
                return stored;
            }
            setError('Nie udało się pobrać danych. Sprawdź łączność z internetem');
            return [];
        } finally {
            setLoading(false);
        }
    }, [db]);

    useEffect(() => {
        void getTests();
    }, [getTests]);

    const reload = useCallback(() => {
        void getTests(true);
    }, [getTests]);

    const findTest = (testId: string): TestSummary | undefined => {
        return tests?.find((t) => t.id === testId);
    }

    return (
        <TestsContext.Provider value={{tests, loading, error, reload, findTest}}>
            {children}
        </TestsContext.Provider>
    );
}

export const useTests = () => {
    const context = useContext(TestsContext);
    return context;
}
