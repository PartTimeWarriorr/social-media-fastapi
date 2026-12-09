import CreateSurveyForm from "../forms/CreateSurveyForm";
import DialogBox from "./DialogBox";
import { Button } from "@chakra-ui/react";

const CreateSurveyButton = () => {
    return (
        <DialogBox
            formId="createSurveyForm"
            title="Create Survey"
            confirmText="Publish"
            trigger={
                <Button variant="outline" size="sm">
                    Create Survey
                </Button>
            }
        >
            <CreateSurveyForm formId="createSurveyForm" />
        </DialogBox>
    );
};

export default CreateSurveyButton;
