import UpdateUserForm from "../forms/UpdateUserForm";
import DialogBox from "./DialogBox";
import { Button } from "@chakra-ui/react";

interface UpdateUserButtonProps {
    userId: number;
}
const UpdateUserButton = ({ userId }: UpdateUserButtonProps) => {
    return (
        <DialogBox
            formId="updateUserForm"
            title="Edit Profile"
            confirmText="Confirm"
            trigger={
                <Button variant={"outline"} size={"sm"}>
                    Edit Profile
                </Button>
            }
        >
            <UpdateUserForm formId="updateUserForm" userId={userId} />
        </DialogBox>
    );
};

export default UpdateUserButton;
