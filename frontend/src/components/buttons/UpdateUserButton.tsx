import UpdateUserForm from "../forms/UpdateUserForm";
import DialogBoxButton from "./DialogBoxButton";

interface UpdateUserButtonProps {
    userId: number;
}
const UpdateUserButton = ({userId}: UpdateUserButtonProps) => {
    return (
        <DialogBoxButton
            formId="updateUserForm"
            title="Edit Profile"
            confirmText="Confirm"
            cancelText="Cancel"
            openText="Edit Profile"
        >
            <UpdateUserForm formId="updateUserForm" userId={userId}/>
        </DialogBoxButton>
    );
};

export default UpdateUserButton;
