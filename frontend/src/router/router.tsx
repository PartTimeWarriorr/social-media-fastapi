import { createBrowserRouter } from "react-router";
import Feed from "@/components/pages/Feed";
import App from "@/App";
import Profile from "@/components/pages/Profile";
import PostDetails from "@/components/pages/PostDetails";

const routes = [
    {
        path: "/",
        element: <App/>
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
        element: <PostDetails/>
    },
    {
        path: "users",
        // element: 
    },
];

const router = createBrowserRouter(routes);
export default router;