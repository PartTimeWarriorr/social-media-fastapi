import { Text } from "@chakra-ui/react";
import { useParams } from "react-router";
import SideBar from "../buttons/SideBar";
import Feed from "./Feed";
import useFetch from "@/hooks/useFetch";
import type { GroupSchema } from "@/types/GroupSchemas";
import { useEffect, useState } from "react";
import { getGroup } from "@/api/requests";

const Group = () => {
    const params = useParams();
    const [group, setGroup] = useState<GroupSchema | null>(null);

    useEffect(() => {
        getGroup(params.id!)
            .then((data) => setGroup(data))
            .catch((err) => console.error(err));
    }, [params.id]);

    return (
        <>
            <Text>{group?.name}</Text>
            <SideBar />
            <Feed {...{ feedtype: "GROUP", groupId: params.id! }} />
        </>
    );
};

export default Group;
