import { Button } from "@chakra-ui/react";
import CreatePostForm from "../forms/CreatePostForm";
import DialogBox from "./DialogBox";

const CreatePostButton = () => {
    return (
        <DialogBox
            formId="createPostForm"
            title="Create Post"
            confirmText="Publish"
            trigger={
                <Button variant={"outline"} size="sm">
                    Create Post
                </Button>
            }
        >
            <CreatePostForm formId="createPostForm"/>
        </DialogBox>
    );
};

export default CreatePostButton;
