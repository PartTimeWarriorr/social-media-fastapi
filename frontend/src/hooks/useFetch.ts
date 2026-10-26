import { useEffect, useState } from "react";

const useFetch = <T>(url: string): { data: T | null; error: Error | null; loading: boolean } => {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(url)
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

    return { data, error, loading };
};

export default useFetch;
