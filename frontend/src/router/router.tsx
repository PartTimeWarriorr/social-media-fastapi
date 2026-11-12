import { createBrowserRouter } from "react-router";
import Feed from "@/components/pages/Feed";
import Profile from "@/components/pages/Profile";
import PostDetails from "@/components/pages/PostDetails";
import LoginForm from "@/components/forms/LoginForm";
import SideBar from "@/components/buttons/SideBar";
import SurveyDetails from "@/components/pages/SurveyDetails";

const routes = [
    {
        path: "/",
        element: (
            <>
                <SideBar />
                <Feed areUserPosts={false} />
            </>
        ),
    },
    {
        path: "login",
        element: <LoginForm />,
    },
    {
        path: "post/:id",
        element: <PostDetails />,
    },
    {
        path: "survey/:id",
        element: <SurveyDetails />,
    },
    {
        path: "users",
        // element:
    },
    {
        path: "user/:id",
        element: (
            <>
                <SideBar />
                <Profile />
            </>
        ),
    },
];

const router = createBrowserRouter(routes);
export default router;
