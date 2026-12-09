type RequestOptions = Omit<RequestInit, "body"> & {
    body?: unknown;
    requireAuth: boolean;
};

export const API_URL = "http://localhost:8000";

export const apiRequest = async <T>(endpoint: string, options: RequestOptions): Promise<T> => {
    const { body, headers, requireAuth, ...rest } = options;
    const isFormData = body instanceof FormData;

    const requestHeaders = new Headers(headers);

    if (!isFormData && requestHeaders.get("Content-Type") === null) {
        requestHeaders.set("Content-Type", "application/json");
    }

    if (requireAuth) {
        const accessToken = localStorage.getItem("access_token");
        if (accessToken) {
            requestHeaders.set("Authorization", `Bearer ${accessToken}`);
        }
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
        ...rest,
        body: bodyHelper(body),
        headers: requestHeaders,
    });

    if (res.status === 401) {
        localStorage.removeItem("access_token");
        window.dispatchEvent(new Event("auth:logout"));
        throw new Error("Please log in.")
    }

    if (!res.ok) {
        const message = await res.text();
        throw new Error(message || `Request failed ${res.status}`);
    }

    if (res.status === 204) {
        return undefined as T;
    }

    return res.json();
};

const bodyHelper = (body?: unknown): BodyInit | undefined => {
    if (body === undefined) return undefined;
    if (body instanceof FormData) return body;
    return JSON.stringify(body);
};
