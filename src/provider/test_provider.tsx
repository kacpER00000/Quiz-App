import { createContext, ReactNode, useContext } from "react";
import { TestSummary } from "../data/tests";
import { request } from "../api/client";
import { toTestList } from "../api/adapters";
import { useRemote } from "../api/use_remote";

type TestsProviderType = {
    tests: TestSummary[] | null;
    loading: boolean;
    error: string | null;
    reload: () => void;
    findTest: (testId: string) => TestSummary | undefined;
}

const TestsContext = createContext<TestsProviderType | undefined>(undefined);

export const TestsProvider = ({children}: {children: ReactNode}) => {
    const { data: tests, loading, error, reload } = useRemote(() =>
        request(`${process.env.EXPO_PUBLIC_API_URL}/tests`)
            .then(res => res.json())
            .then(toTestList)
    );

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