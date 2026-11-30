import CreateSurveyForm from "../forms/CreateSurveyForm";
import DialogBoxButton from "./DialogBoxButton";

const CreateSurveyButton = () => {
    return (
        <DialogBoxButton
            formId="createSurveyForm"
            title="Create Survey"
            confirmText="Publish"
            openText="Create Survey"
        >
            <CreateSurveyForm formId="createSurveyForm"/>
        </DialogBoxButton>
    );
};

export default CreateSurveyButton;
