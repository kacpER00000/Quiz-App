import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { TestSummary } from "../data/tests";
import { request } from "../api/client";
import { toTestList } from "../api/adapters";

type TestsProviderType = {
    tests: TestSummary[] | undefined,
    findTest: (testId: string) => TestSummary | undefined
}

const TestsContext = createContext<TestsProviderType | undefined>(undefined);

export const TestsProvider = ({children}: {children: ReactNode}) => {
    const [tests, setTests] = useState<TestSummary[] | undefined>(undefined);

    useEffect(() => {
        request(`${process.env.EXPO_PUBLIC_API_URL}/tests`).then(res => res.json())
            .then(toTestList)
            .then(setTests)
            .catch(err => 
                console.error(err)
            );
    },[]);

    const findTest = (testId: string): TestSummary | undefined => {
        return tests?.find((t) => t.id === testId);
    }
    return(
        <TestsContext.Provider value={{tests, findTest}}>
            {children}
        </TestsContext.Provider>
    );
}

export const useTests = () => {
    const context = useContext(TestsContext);
    return context;
}