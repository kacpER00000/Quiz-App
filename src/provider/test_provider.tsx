import { createContext, ReactNode, useContext, useEffect } from "react";
import { TestSummary } from "../data/tests";
import { request } from "../api/client";
import { toTasks, toTestList } from "../api/adapters";
import { useRemote } from "../api/use_remote";
import { useSQLiteContext } from "expo-sqlite";
import { saveTasksToCache, saveTestsToCache } from "../db/database";
import { Task } from "../data/tasks";
import { te } from "date-fns/locale";

type TestsProviderType = {
    tests: TestSummary[] | null;
    loading: boolean;
    error: string | null;
    reload: () => void;
    findTest: (testId: string) => TestSummary | undefined;
}

const TestsContext = createContext<TestsProviderType | undefined>(undefined);

export const TestsProvider = ({children}: {children: ReactNode}) => {
    const db = useSQLiteContext();
    const { data: tests, loading, error, reload } = useRemote(() =>
        request(`${process.env.EXPO_PUBLIC_API_URL}/tests`)
            .then(res => res.json())
            .then(toTestList)
    );

    useEffect(() => {
        if(!tests || tests.length === 0){ return; }
        const syncCache = async () => {
            await saveTestsToCache(db, tests);

            const taskEntries = await Promise.all(
                tests.map(async test => {
                    const res = await request(`${process.env.EXPO_PUBLIC_API_URL}/test/${test.id}`);
                    const rawTasks = await res.json();
                    return { testId: test.id, tasks: toTasks(rawTasks) };
                })
            )

            await saveTasksToCache(db, taskEntries);
        }

        syncCache();
    }, [tests, db])

    const findTest = (testId: string): TestSummary | undefined => {
        return tests?.find((t) => t.id === testId);
    }

    return(
        <TestsContext.Provider value={{tests, loading, error, reload, findTest}}>
            {children}
        </TestsContext.Provider>
    );
}

export const useTests = () => {
    const context = useContext(TestsContext);
    return context;
}