import { HiUpload } from "react-icons/hi";
import { Button, FileUpload, Input, Switch, Textarea, VStack } from "@chakra-ui/react";
import { useState } from "react";

interface CreatePostFormProps {
    formId: string;
}

const CreatePostForm = ({ formId }: CreatePostFormProps) => {
    const [privateForm, setPrivateForm] = useState(false);

    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();

        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
            throw new Error("You need to log in first.");
        }

        const formData = new FormData(e.target);

        const image = formData.get("image");
        if (image instanceof File && image.size === 0)
            formData.delete("image");

        formData.append("visibility", privateForm ? "private" : "public");

        const response = await fetch("http://localhost:8000/post/", {
            method: "POST",
            body: formData,
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (!response.ok) {
            throw new Error(`Opps ${response.statusText}`);
        }
    };
    return (
        <form id={formId} onSubmit={handleSubmit}>
            <VStack gap="1rem">
                <Input name="title" placeholder="Post title" required />
                <Textarea name="content" placeholder="What's on your mind..." required />
                <FileUpload.Root maxFiles={1} accept={["image/*"]} maxFileSize={1000 * 1000 * 10}>
                    <FileUpload.HiddenInput name="image" />
                    <FileUpload.Trigger asChild>
                        <Button variant="outline" size="sm">
                            <HiUpload /> Upload image
                        </Button>
                    </FileUpload.Trigger>
                    <FileUpload.List />
                </FileUpload.Root>
                <Switch.Root
                    checked={privateForm}
                    onCheckedChange={() => setPrivateForm(!privateForm)}
                >
                    <Switch.HiddenInput />
                    <Switch.Control>
                        <Switch.Thumb />
                    </Switch.Control>
                    <Switch.Label>Post in group</Switch.Label>
                </Switch.Root>
                {privateForm && <Input name="group_id" placeholder="group_id" required />}
            </VStack>
        </form>
    );
};

export default CreatePostForm;
