import { useEffect, useState } from "react";

interface UseFetchResult<T> {
    data: T | null;
    error: Error | null;
    loading: boolean;
    setData: React.Dispatch<React.SetStateAction<T | null>>;
}

const useFetch = <T>(url: string, requireAuth: boolean = false): UseFetchResult<T> => {
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    const requestHeaders = new Headers();
    // if (requireAuth) {
        const accessToken = localStorage.getItem("access_token");
        // if (!accessToken) {
        //     throw new Error("You need to log in first.");
        // }
        if (accessToken) {
            requestHeaders.set("Authorization", `Bearer ${accessToken}`);
        }

    // }
    useEffect(() => {
        fetch(url, {headers: requestHeaders})
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`Error on fetch request: ${res.status}`);
                }
                return res.json();
            })
            .then((d) => setData(d))
            .catch((err) => {
                setError(err);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [url]);

    return { data, error, loading, setData };
};

export default useFetch;
