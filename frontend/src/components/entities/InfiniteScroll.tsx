import { Center, Spinner, Stack, Box } from "@chakra-ui/react";
import React, { useState, useCallback, useRef, useEffect } from "react";
interface InfiniteScrollProps<T, P> {
    fetchRequest: (page: number) => Promise<T[]>;
    EntityComponent: React.ComponentType<P>;
    getEntityProps: (entity: T) => P;
    entities: T[];
    setEntities: React.Dispatch<React.SetStateAction<T[]>>;
    emptyMessage: string;
    endOfResultsMessage: string;
}

const InfiniteScroll = <T extends { id: number }, P>({
    fetchRequest,
    EntityComponent,
    getEntityProps,
    entities,
    setEntities,
    emptyMessage,
    endOfResultsMessage,
}: InfiniteScrollProps<T, P>) => {
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [end, setEnd] = useState(false);

    const observableRef = useRef<HTMLDivElement>(null);

    const handleIntersect = useCallback(async () => {
        try {
            setLoading(true);
            const data = await fetchRequest(page);
            if (data.length === 0) {
                setEnd(true);
                return;
            }
            setEntities((prev) => [...prev, ...data]);
            setPage((page) => page + 1);
        } catch (err) {
            if (err instanceof Error) {
                console.error(err);
                setError(err);
            }
        } finally {
            setLoading(false);
        }
    }, [page, fetchRequest, setEntities]);

    useEffect(() => {
        const element = observableRef.current;
        if (!element) return;
        const options = {
            root: null,
            rootMargin: "30px",
            threshold: 1.0,
        };
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) handleIntersect();
            });
        }, options);
        observer.observe(element);

        return () => {
            observer.disconnect();
        };
    }, [handleIntersect]);

    return (
        <>
            <Stack gap="1rem" mt="0.5rem" mb="0.5rem">
                {entities.length === 0 && !loading && <Center>{emptyMessage}</Center>}
                {entities.length >= 0 &&
                    entities.map((entity) => (
                        <EntityComponent key={entity.id} {...getEntityProps(entity)} />
                    ))}
            </Stack>
            {loading && (
                <Center>
                    <Spinner />
                </Center>
            )}
            {error && <Center>Error...</Center>}
            <>{end ? <Center>{endOfResultsMessage}</Center> : <Box ref={observableRef}></Box>}</>
        </>
    );
};
export default InfiniteScroll;
