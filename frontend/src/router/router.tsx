import { createBrowserRouter } from "react-router";
import Feed from "@/components/pages/Feed";
import Profile from "@/components/pages/Profile";
import PostDetails from "@/components/pages/PostDetails";
import LoginForm from "@/components/forms/LoginForm";
import SideBar from "@/components/buttons/SideBar";
import SurveyDetails from "@/components/pages/SurveyDetails";
import Group from "@/components/pages/Group";
import { Text } from "@chakra-ui/react";
import MyGroups from "@/components/pages/MyGroups";
import ProtectedRoute from "./ProtectedRoute";
import AuthSessionHandler from "./AuthSessionHandler";
import NotificationTab from "@/components/pages/NotificationTab";

const routes = [
    {
        path: "/",
        element: <AuthSessionHandler />,
        children: [
            {
                index: true,
                element: (
                    <>
                        <SideBar />
                        <Feed feedtype="PUBLIC" />
                    </>
                ),
            },
            {
                path: "login",
                element: <LoginForm />,
            },
            {
                path: "register",
                element: <Text>Register here.</Text>,
            },
            {
                path: "notifications",
                element: (
                    <>
                        <SideBar />
                        <NotificationTab />
                    </>
                ),
            },
            {
                path: "post/:id",
                element: (
                    <>
                        <SideBar />
                        <PostDetails />,
                    </>
                ),
            },
            {
                path: "survey/:id",
                element: (
                    <>
                        <SideBar />
                        <SurveyDetails />,
                    </>
                ),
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
            {
                element: <ProtectedRoute />,
                children: [
                    {
                        path: "my-groups",
                        element: <MyGroups />,
                    },
                    {
                        path: "group/:id",
                        element: <Group />,
                    },
                ],
            },
        ],
    },
];

const router = createBrowserRouter(routes);
export default router;
