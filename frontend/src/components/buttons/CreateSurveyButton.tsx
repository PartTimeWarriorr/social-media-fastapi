import CreateSurveyForm from "../forms/CreateSurveyForm";
import DialogBox from "./DialogBox";
import { Button, Box, Text} from "@chakra-ui/react";
import { FaFeatherPointed } from "react-icons/fa6";

const CreateSurveyButton = () => {
    return (
        <DialogBox
            formId="createSurveyForm"
            title="Create Survey"
            confirmText="Publish"
            trigger={
                <Button
                    backgroundColor="green.fg"
                    variant="solid"
                    _hover={{ backgroundColor: "green.muted", color: "green.fg" }}
                >
                    <Box w="2rem" alignContent={"center"} display={"flex"}>
                        <FaFeatherPointed />
                    </Box>
                    <Text w="6rem" textAlign={"left"}>
                        Create Survey
                    </Text>
                    
                </Button>
            }
        >
            <CreateSurveyForm formId="createSurveyForm" />
        </DialogBox>
    );
};

export default CreateSurveyButton;
