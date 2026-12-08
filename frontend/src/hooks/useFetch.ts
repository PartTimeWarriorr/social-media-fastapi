import { useEffect, useState } from "react";

interface UseFetchResult<T> {
    data: T | null;
    error: Error | null;
    loading: boolean;
    setLoading: React.Dispatch<React.SetStateAction<boolean>>;
    setData: React.Dispatch<React.SetStateAction<T | null>>;
}

const useFetch = <T>(request: () => Promise<T>): UseFetchResult<T> => {
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState<Error | null>(null);
    const [loading, setLoading] = useState(true);

    const requestHeaders = new Headers();
    const accessToken = localStorage.getItem("access_token");
    if (accessToken) {
        requestHeaders.set("Authorization", `Bearer ${accessToken}`);
    }

    useEffect(() => {
        const fetchFunction = async () => {
            setLoading(true);
            setError(null);
            try {
                const result = await request();
                setData(result);
            } catch (err) {
                setError(err instanceof Error ? err : new Error("Unknown error"));
            } finally {
                setLoading(false);
            }
        };
        fetchFunction();
    }, [request]);

    return { data, error, loading, setLoading, setData };
};

export default useFetch;
