import { createBrowserRouter } from "react-router";
import Feed from "@/components/pages/Feed";
import App from "@/App";
import Profile from "@/components/pages/Profile";
import PostDetails from "@/components/pages/PostDetails";
import CreatePostButton from "@/components/buttons/CreatePostButton";
import LoginForm from "@/components/forms/LoginForm";
import CreateCommentForm from "@/components/forms/CreateCommentForm";
import Survey from "@/components/entities/Survey";
import SideBar from "@/components/buttons/SideBar";
import CreateSurveyButton from "@/components/buttons/CreateSurveyButton";

const routes = [
    {
        path: "/",
        element: <Feed />,
    },
    {
        path: "login",
        element: <LoginForm />,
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
        path: "survey",
        element: <Survey id={"sads"} />,
    },
    {
        path: "surveyform",
        element: <CreateSurveyButton/>
    },
    {
        path: "demo",
        element: <SideBar />,
    },
    {
        path: "demo2",
        element: (
            <>
                <SideBar />
                <Feed />
            </>
        ),
    },
];

const router = createBrowserRouter(routes);
export default router;
