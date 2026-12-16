import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { Task } from "../data/tasks";
import { loadTasks as loadTasksFromDb } from "../db/database";
import { shuffle } from "../utils/shuffle";

type TasksProviderType = {
    tasks: Task[];
    loadTasks: (testId: string) => Promise<void>;
    loading: boolean;
    error: string | null;
};

const TasksContext = createContext<TasksProviderType | undefined>(undefined);

export const TasksProvider = ({ children }: { children: ReactNode }) => {
    const db = useSQLiteContext();
    const [data, setData] = useState<Task[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const requestIdRef = useRef(0);
    
    const tasks = useMemo(() => shuffle(data ?? []), [data]);

    const loadTasks = useCallback(async (testId: string): Promise<void> => {
        const requestId = ++requestIdRef.current;
        setLoading(true);
        setError(null);
        setData([]);

        try {
            const storedTasks = await loadTasksFromDb(db, testId);
            if (requestId === requestIdRef.current) {
                setData(storedTasks);
            }
        } catch (caught) {
            console.warn(caught);
            if (requestId === requestIdRef.current) {
                setData([]);
                setError("Nie udało się wczytać pytań z bazy danych.");
            }
        } finally {
            if (requestId === requestIdRef.current) {
                setLoading(false);
            }
        }
    }, [db]);

    return (
        <TasksContext.Provider value={{ tasks, loadTasks, loading, error }}>
            {children}
        </TasksContext.Provider>
    );
};

export const useTasks = (): TasksProviderType => {
    const context = useContext(TasksContext);
    if (!context) {
        throw new Error("useTasks must be used within a TasksProvider");
    }
    return context;
};
