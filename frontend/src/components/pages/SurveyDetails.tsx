import { useParams } from "react-router";
import useFetch from "@/hooks/useFetch";
import Survey from "../entities/Survey";
import { Box, Center, Spinner} from "@chakra-ui/react";
import CommentSection from "../entities/CommentSection";
import type SurveyParams from "@/types/SurveyParams";
import type { SurveySchema } from "@/types/SurveySchemas";
import { useCallback } from "react";
import { getSurveyById } from "@/api/survey";

const SurveyDetails = () => {
    const params = useParams<SurveyParams>();
    const initRequest = useCallback(() => getSurveyById(Number(params.id)), [params]);
    const { data: survey, error, loading } = useFetch<SurveySchema>(initRequest);

    if (loading)
        return (
            <Center>
                <Spinner />
            </Center>
        );
    if (error) return <p>Error loading survey: {error.message}</p>;
    if (!survey) return <p>Survey not found.</p>;

    return (
        <Box w="100%" m="auto">
            <Survey survey={survey} details={true} />
            <CommentSection entityId={Number(params.id)} entityType={"survey"} />
        </Box>
    );
};

export default SurveyDetails;
