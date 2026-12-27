import { createContext, type RefObject } from "react";
import type { UserSchema } from "./types/UserSchemas";

interface AppContextType {
    user: UserSchema | null;
    setUser: (user: UserSchema | null) => void;
    refreshUser: () => Promise<void>;
    logout: () => void;
    socket: RefObject<WebSocket | null>;
}
const AppContext = createContext<AppContextType | undefined>(undefined);

export default AppContext;
