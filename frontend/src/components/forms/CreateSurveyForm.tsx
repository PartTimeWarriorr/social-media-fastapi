import { VStack, Input, Textarea, Switch } from "@chakra-ui/react";
import { useState } from "react";
import SurveyOptions from "./SurveyOptions";
import { createSurvey } from "@/api/survey";
import appToaster from "../ui/appToaster";
interface CreateSurveyFormProps {
    formId: string;
}
type SurveyForm = {
    title: string;
    content: string;
    groupId?: string;
};
const CreateSurveyForm = ({ formId }: CreateSurveyFormProps) => {
    const [isPrivateForm, setIsPrivateForm] = useState(false);
    const [form, setForm] = useState<SurveyForm>({ title: "", content: "" });
    const [options, setOptions] = useState<Array<{ id: string; value: string }>>([
        { id: crypto.randomUUID(), value: "Option 1" },
    ]);
    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            const optionValues = options.map((op) => op.value.trim()).filter((s) => s.length > 0);
            const data = {
                ...form,
                visibility: isPrivateForm ? "private" : "public",
                options: optionValues,
            };
            await createSurvey(data);
            appToaster.success("Survey created successfully.");
        } catch (err) {
            console.error(err);
            appToaster.error("Problem when creating survey.");
        }
    };
    return (
        <form id={formId} onSubmit={handleSubmit}>
            <VStack gap="1rem">
                <Input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    name="title"
                    placeholder="Survey title"
                    required
                />
                <Textarea
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    name="content"
                    placeholder="Describe your survey"
                    required
                />
                <SurveyOptions options={options} onUpdate={setOptions} />
                <Switch.Root
                    checked={isPrivateForm}
                    onCheckedChange={() => setIsPrivateForm(!isPrivateForm)}
                >
                    <Switch.HiddenInput />
                    <Switch.Control>
                        <Switch.Thumb />
                    </Switch.Control>
                    <Switch.Label>Post in group</Switch.Label>
                </Switch.Root>
                {isPrivateForm && (
                    <Input
                        value={form.groupId ?? ""}
                        onChange={(e) => setForm({ ...form, groupId: e.target.value })}
                        name="group_id"
                        placeholder="group_id"
                        required
                    />
                )}
            </VStack>
        </form>
    );
};

export default CreateSurveyForm;
