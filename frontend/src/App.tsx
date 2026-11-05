import { HStack } from "@chakra-ui/react";
import RoutingButton from "./components/buttons/RoutingButton";
function App() {
    return (
        <>
            <HStack m="1rem">
                <RoutingButton to="feed">Feed</RoutingButton>
                <RoutingButton to="george">George</RoutingButton>
                <RoutingButton to="feed">Feed</RoutingButton>
            </HStack>
        </>
    );
}

export default App;
