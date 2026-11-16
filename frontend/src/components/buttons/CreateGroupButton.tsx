// import CreatePostForm from "../forms/CreatePostForm";
import CreateGroupForm from "../forms/CreateGroupForm";
import DialogBoxButton from "./DialogBoxButton";

const CreateGroupButton = () => {
    return (
        <DialogBoxButton
            formId="createGroupForm"
            title="Create Group"
            confirmText="Publish"
            cancelText="Cancel"
            openText="Create Group"
        >
            <CreateGroupForm formId="createGroupForm" />
        </DialogBoxButton>
    );
};

export default CreateGroupButton;
