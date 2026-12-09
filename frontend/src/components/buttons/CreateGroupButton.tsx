import { Button } from "@chakra-ui/react";
import CreateGroupForm from "../forms/CreateGroupForm";
import DialogBox from "./DialogBox";

const CreateGroupButton = () => {
    return (
        <DialogBox
            formId="createGroupForm"
            title="Create Group"
            confirmText="Publish"
            trigger={
                <Button variant={"outline"} size="sm">
                    Create Group
                </Button>
            }
        >
            <CreateGroupForm formId="createGroupForm" />
        </DialogBox>
    );
};

export default CreateGroupButton;
