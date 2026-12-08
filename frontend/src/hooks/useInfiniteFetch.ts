import { useEffect, useState } from "react";

interface UseInfiniteFetchResult<T> {
    data: T | null;
    error: Error | null;
    loading: boolean;
    setLoading: React.Dispatch<React.SetStateAction<boolean>>;
    setData: React.Dispatch<React.SetStateAction<T | null>>;
}

const useInfiniteFetch = <T>(request: () => Promise<T>): UseInfiniteFetchResult<T> => {
    const [page, setPage] = useState(1);
    const [data, setData] = useState<T[]>([]);
    const [error, setError] = useState<Error | null>(null);
    const [loading, setLoading] = useState(true);

    // const requestHeaders = new Headers();
    // const accessToken = localStorage.getItem("access_token");
    // if (accessToken) {
    //     requestHeaders.set("Authorization", `Bearer ${accessToken}`);
    // }

    // useEffect(() => {
    //     const fetchFunction = async () => {
    //         setLoading(true);
    //         setError(null);
    //         try {
    //             const result = await request();
    //             setData(result);
    //         } catch (err) {
    //             setError(err instanceof Error ? err : new Error("Unknown error"));
    //         } finally {
    //             setLoading(false);
    //         }
    //     };
    //     fetchFunction();
    // }, [request]);
    useEffect(() => {

    }, [request]);

    // return { data, error, loading, setLoading, setData };
};

export default useInfiniteFetch;
