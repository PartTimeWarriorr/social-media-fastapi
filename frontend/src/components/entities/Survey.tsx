import { Text } from "@chakra-ui/react";

interface SurveyProps {
    id: string;
}
const Survey = ({ id }: SurveyProps) => {
    return <Text>This is a survey.</Text>;
};

export default Survey;
