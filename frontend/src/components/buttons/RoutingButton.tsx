import { Button, type ButtonProps } from "@chakra-ui/react";
import RoutingLink from "./RoutingLink";

interface RoutingButtonProps extends ButtonProps {
    to: string;
    text: string;
}

const RoutingButton = ({ to, text, ...props }: RoutingButtonProps) => {
    return <RoutingLink to={to} trigger={<Button w="100%" {...props}>{text}</Button>} />;
};

export default RoutingButton;
