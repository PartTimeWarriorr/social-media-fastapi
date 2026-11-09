import { createContext } from "react";
import type UserSchema from "./types/UserSchema";

interface AppContextType {
    user: UserSchema | null;
    setUser: (user: UserSchema | null) => void;
}
const AppContext = createContext<AppContextType | undefined>(undefined);

export default AppContext;
