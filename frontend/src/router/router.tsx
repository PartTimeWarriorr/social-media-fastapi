import { createBrowserRouter } from "react-router";
import Feed from "@/components/pages/Feed";
import Profile from "@/components/pages/Profile";
import PostDetails from "@/components/pages/PostDetails";
import LoginForm from "@/components/forms/LoginForm";
import SideBar from "@/components/buttons/SideBar";
import SurveyDetails from "@/components/pages/SurveyDetails";
import Group from "@/components/pages/Group";
import { Text } from "@chakra-ui/react";
import CreateGroupButton from "@/components/buttons/CreateGroupButton";
import MyGroups from "@/components/pages/MyGroups";
import UpdateUserButton from "@/components/buttons/UpdateUserButton";

const routes = [
    {
        path: "/",
        element: (
            <>
                <SideBar />
                <Feed feedtype="PUBLIC"/>
            </>
        ),
    },
    {
        path: "demo",
        element: <UpdateUserButton userId={3}/>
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
    {
        path: "user/:id/edit",
        element: <Text>Edit page</Text>
    },
    {
        path: "group/:id",
        element: <Group/>
    },
    {
        path: "my-groups",
        element: <MyGroups/>
    }
];

const router = createBrowserRouter(routes);
export default router;
