import { StrictMode, useCallback, useEffect, useRef, useState } from "react";
import { Provider } from "./components/ui/provider";
import { RouterProvider } from "react-router";
import router from "@/router/router";
import AppContext from "./AppContext";
import getMe from "./auth/getMe";
import type { UserSchema } from "./types/UserSchemas";
import Toaster from "./components/ui/Toaster.tsx";
import { formatNotification } from "./util/notificationFormat.ts";
import type { NotificationSchema } from "./types/NotificationSchemas.ts";

function App() {
    const [user, setUser] = useState<UserSchema | null>(null);
    const socket = useRef<WebSocket | null>(null);

    const refreshUser = async () => {
        try {
            const userData = await getMe();
            setUser(userData);
            socket.current = new WebSocket(`ws://localhost:8000/ws/${userData?.id}/notifications`);
        } catch (err) {
            console.error(err);
            setUser(null);
        }
    };

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const userData = await getMe();
                setUser(userData);
                socket.current = new WebSocket(
                    `ws://localhost:8000/ws/${userData?.id}/notifications`,
                );
            } catch (err) {
                console.error(err);
                setUser(null);
            }
        };
        fetchUser();
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem("access_token");
        setUser(null);
    }, []);

    return (
        <>
            <AppContext value={{ user: user, setUser: setUser, refreshUser, logout, socket }}>
                <StrictMode>
                    <Provider defaultTheme="light">
                        <RouterProvider router={router} />
                        <Toaster />
                    </Provider>
                </StrictMode>
            </AppContext>
        </>
    );
}

export default App;
