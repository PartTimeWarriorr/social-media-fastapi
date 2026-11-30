import CreatePostForm from "../forms/CreatePostForm";
import DialogBoxButton from "./DialogBoxButton";

const CreatePostButton = () => {
    return (
        <DialogBoxButton
            formId="createPostForm"
            title="Create Post"
            confirmText="Publish"
            openText="Create Post"
        >
            <CreatePostForm formId="createPostForm" />
        </DialogBoxButton>
    );
};

export default CreatePostButton;
