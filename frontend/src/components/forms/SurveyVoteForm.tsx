import { voteOnSurvey } from "@/api/survey";
import type { SurveyOption } from "@/types/SurveySchemas";
import { RadioGroup, VStack, Button } from "@chakra-ui/react";
import { useState } from "react";
import appToaster from "../ui/appToaster";

interface SurveyVoteFormProps {
    surveyId: number;
    options: Array<SurveyOption>;
    onVoted: () => void;
}
const SurveyVoteForm = ({ surveyId, options, onVoted }: SurveyVoteFormProps) => {
    const [choice, setChoice] = useState<string | null>(null);
    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!choice) return;
        try {
            if (choice === null) throw new Error("Must select choice.");
            await voteOnSurvey(surveyId, { optionId: Number(choice) });
            onVoted();
        } catch (err) {
            console.error(err);
            appToaster.error("Problem when voting on survey.");
        }
    };
    return (
        <form id="surveyVoteForm" onSubmit={handleSubmit}>
            <RadioGroup.Root value={choice} onValueChange={(e) => setChoice(e.value)}>
                <VStack m="1rem" alignItems={"left"}>
                    {options.map((op) => (
                        <RadioGroup.Item
                            _hover={{ bg: "gray.300" }}
                            p="1rem"
                            transition="all 0.2s ease"
                            borderRadius="4px"
                            key={op.id}
                            value={String(op.id)}
                        >
                            <RadioGroup.ItemIndicator />
                            <RadioGroup.ItemHiddenInput />
                            <RadioGroup.ItemText>{op.text}</RadioGroup.ItemText>
                        </RadioGroup.Item>
                    ))}
                </VStack>
            </RadioGroup.Root>
            <Button disabled={!choice} float="right" type="submit" form="surveyVoteForm">
                Submit
            </Button>
        </form>
    );
};

export default SurveyVoteForm;
