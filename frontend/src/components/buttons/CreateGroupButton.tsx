import { Button, Box, Text} from "@chakra-ui/react";
import CreateGroupForm from "../forms/CreateGroupForm";
import DialogBox from "./DialogBox";
import { FaFeatherPointed } from "react-icons/fa6";

const CreateGroupButton = () => {
    return (
        <DialogBox
            formId="createGroupForm"
            title="Create Group"
            confirmText="Publish"
            trigger={
                <Button
                    variant="outline"
                    _hover={{ color: "green.fg" }}
                >
                    <Box w="2rem" alignContent={"center"} display={"flex"}>
                        <FaFeatherPointed />
                    </Box>
                    <Text w="6rem" textAlign={"left"}>
                        Create Group
                    </Text>
                    
                </Button>
            }
        >
            <CreateGroupForm formId="createGroupForm" />
        </DialogBox>
    );
};

export default CreateGroupButton;
