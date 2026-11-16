import { getMemberships } from "@/api/requests";
import { useEffect } from "react";

const MyGroups = () => {
    useEffect(() => {
        getMemberships()
            .then((data) => console.log(data))
            .catch((err) => console.error(err));
    }, []);

    return <></>;
};

export default MyGroups;
