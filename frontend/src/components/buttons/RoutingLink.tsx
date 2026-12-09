import { Link, type LinkProps} from "react-router";

interface RoutingLinkProps extends LinkProps {
    trigger: React.ReactNode;
}
const RoutingLink = ({trigger, ...linkProps}: RoutingLinkProps) => {
    return (
        <Link {...linkProps}>
            {trigger}
        </Link>
    )
}

export default RoutingLink;