import { Button } from "@chakra-ui/react";
import { Link } from "react-router";

interface RoutingButtonProps {
    to: string;
    children: React.ReactNode
}

const RoutingButton = ({ to, children}: RoutingButtonProps) => {
    return (
        <Button asChild backgroundColor={"blue.emphasized"}>
            <Link to={to}>{children}</Link>
        </Button>
    );
};

export default RoutingButton;
