import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { Result, SaveResult } from "../data/results";
import { request } from "../api/client";
import { toResult, toResultList } from "../api/adapters";
import { useIsOnline } from "../api/network";
import { loadResults, saveResultsToCache, saveResultToCache } from "../db/database";
import { format } from "date-fns";

type ResultsProviderType = {
    results: Result[] | null;
    loading: boolean;
    error: string | null;
    reload: () => Promise<void>;
    saveResult: (result: SaveResult) => Promise<void>;
};

const ResultsContext = createContext<ResultsProviderType | undefined>(undefined);

const createLocalResult = (result: SaveResult): Result => ({
    ...result,
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdOn: format(new Date(), 'yyyy-MM-dd HH:mm'),
});

export const ResultsProvider = ({ children }: { children: ReactNode }) => {
    const db = useSQLiteContext();
    const isOnline = useIsOnline();
    const [results, setResults] = useState<Result[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const reload = useCallback(async (): Promise<void> => {
        setLoading(true);
        setError(null);

        if (!isOnline) {
            try {
                const stored = await loadResults(db);
                setResults(stored);
            } catch (caught) {
                console.warn(caught);
                setError("Nie udało się wczytać wyników z pamięci urządzenia.");
            } finally {
                setLoading(false);
            }
            return;
        }

        try {
            const response = await request(`${process.env.EXPO_PUBLIC_API_URL}/results?last=20`);
            const fresh = toResultList(await response.json());
            await saveResultsToCache(db, fresh);
            const updated = await loadResults(db);
            setResults(updated);
        } catch (caught) {
            console.warn(caught);
            const stored = await loadResults(db);
            if (stored.length > 0) {
                setResults(stored);
            } else {
                setError("Nie udało się pobrać wyników. Sprawdź łączność z internetem.");
            }
        } finally {
            setLoading(false);
        }
    }, [db, isOnline]);

    const saveResult = useCallback(async (result: SaveResult): Promise<void> => {
        if (!isOnline) {
            const localResult = createLocalResult(result);
            await saveResultToCache(db, localResult);
            setResults(await loadResults(db));
            return;
        }

        let resultToStore: Result = createLocalResult(result);
        try {
            const response = await request(`${process.env.EXPO_PUBLIC_API_URL}/result`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(result),
            });
            const raw: unknown = await response.json();
            resultToStore = toResult(raw);
        } catch (caught) {
            console.warn(caught);
        }

        await saveResultToCache(db, resultToStore);
        setResults(await loadResults(db));
    }, [db, isOnline]);

    useEffect(() => {
        void reload();
    }, [reload]);

    return (
        <ResultsContext.Provider value={{ results, loading, error, reload, saveResult }}>
            {children}
        </ResultsContext.Provider>
    );
};

export const useResults = (): ResultsProviderType => {
    const context = useContext(ResultsContext);
    if (!context) {
        throw new Error("useResults must be used within a ResultsProvider");
    }
    return context;
};
