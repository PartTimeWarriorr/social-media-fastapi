import { createBrowserRouter } from "react-router";
import Feed from "@/components/pages/Feed";
import App from "@/App";
import Profile from "@/components/pages/Profile";
import Post from "@/components/entities/Post";

const routes = [
    {
        path: "/",
        element: <App/>
    },
    {
        path: "users",
        // element: 
    },
    {
        path: "feed",
        element: <Feed/>,
    },
    {
        path: "user/:id",
        element: <Profile/>
    },
    {
        path: "post/:id",
        element: <Post/>
    }
];

const router = createBrowserRouter(routes);
export default router;