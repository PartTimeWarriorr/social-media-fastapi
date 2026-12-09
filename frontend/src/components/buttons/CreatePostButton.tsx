import { Button, HStack, Text, Box } from "@chakra-ui/react";
import CreatePostForm from "../forms/CreatePostForm";
import DialogBox from "./DialogBox";
import { FaFeatherPointed } from "react-icons/fa6";

const CreatePostButton = () => {
    return (
        <DialogBox
            formId="createPostForm"
            title="Create Post"
            confirmText="Publish"
            trigger={
                <Button
                    backgroundColor="green.fg"
                    variant="solid"
                    _hover={{ backgroundColor: "green.muted", color: "green.fg" }}
                >
                    <Box w="2rem" alignContent={"center"} display={"flex"}>
                        <FaFeatherPointed />
                    </Box>
                    <Text w="6rem" textAlign={"left"}>
                        Create Post
                    </Text>
                    
                </Button>
            }
        >
            <CreatePostForm formId="createPostForm" />
        </DialogBox>
    );
};

export default CreatePostButton;
