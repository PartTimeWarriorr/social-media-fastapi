import { createBrowserRouter } from "react-router";
import Feed from "@/components/pages/Feed";
import App from "@/App";
import Profile from "@/components/pages/Profile";
import PostDetails from "@/components/pages/PostDetails";
import CreatePostButton from "@/components/buttons/CreatePostButton";
import LoginForm from "@/components/forms/LoginForm";
import CreateCommentForm from "@/components/forms/CreateCommentForm";

const routes = [
    {
        path: "/",
        element: <Feed />,
    },
    {
        path: "login",
        element: <LoginForm/>
    },
    {
        path: "user/:id",
        element: <Profile />,
    },
    {
        path: "post/:id",
        element: <PostDetails />,
    },
    {
        path: "users",
        // element:
    },
    {
        path: "demo",
        element: <CreateCommentForm/>
    },
];

const router = createBrowserRouter(routes);
export default router;
