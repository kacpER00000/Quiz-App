import { useCallback, useEffect, useRef, useState } from "react";

export type Remote<T> = {
    loading: boolean;
    error: string | null;
    reload: () => Promise<T | undefined>
}

export function useRemote<T>(load: () => Promise<T>): Remote<T> {
    const loadRef = useRef(load);
    useEffect(() => { loadRef.current = load; })

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // const reload = useCallback(async () => {
    //     setLoading(true);
    //     setError(null);
    //     try{
    //         setData(await loadRef.current());
    //     } catch (caught) {
    //         console.warn(caught);
    //         setError('Nie udało się pobrać danych. Sprawdź łączność z internetem');
    //     } finally {
    //         setLoading(false);
    //     }
    // },[])

    const reload = async (): Promise<T | undefined> => {
        setLoading(true);
        setError(null);
        try{
            return await loadRef.current()
        } catch(caught){
            console.warn(caught);
            setError('Nie udało się pobrać danych. Sprawdź łączność z internetem');
        } finally{
            setLoading(false);
        }
    }

    // useEffect(() => { void reload(); }, [reload])

    return { loading, error, reload }
}