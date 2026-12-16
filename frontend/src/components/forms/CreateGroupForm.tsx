import { createGroup } from "@/api/group";
import { VStack, Input, Textarea, FileUpload, Button } from "@chakra-ui/react";
import { HiUpload } from "react-icons/hi";
import appToaster from "../ui/appToaster";
interface CreateGroupFormProps {
    formId: string;
}
const CreateGroupForm = ({ formId }: CreateGroupFormProps) => {
    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();

        try {
            const formData = new FormData(e.target);
            const image = formData.get("icon");
            if (image instanceof File && image.size === 0) formData.delete("icon");
            await createGroup(formData);
            appToaster.success("Group created successfully.");
        } catch (err) {
            console.error(err);
            appToaster.error("Problem when creating group.");
        }
    };
    return (
        <form id={formId} onSubmit={handleSubmit}>
            <VStack gap="1rem">
                <Input name="name" placeholder="Group name" required />
                <Textarea
                    name="description"
                    placeholder="What's the purpose of your group"
                    required
                />
                <FileUpload.Root maxFiles={1} accept={["image/*"]} maxFileSize={1000 * 1000 * 10}>
                    <FileUpload.HiddenInput name="icon" />
                    <FileUpload.Trigger asChild>
                        <Button variant="outline" size="sm">
                            <HiUpload /> Upload group icon
                        </Button>
                    </FileUpload.Trigger>
                    <FileUpload.List />
                </FileUpload.Root>
            </VStack>
        </form>
    );
};

export default CreateGroupForm;
