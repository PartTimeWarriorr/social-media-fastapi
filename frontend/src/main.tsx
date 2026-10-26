import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "@/components/ui/provider.tsx";
import App from "./App.tsx";
import { RouterProvider } from "react-router";
import router from "./router/router.tsx";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Provider defaultTheme="light">
        <RouterProvider router={router}/>
        </Provider>
    </StrictMode>,
);
