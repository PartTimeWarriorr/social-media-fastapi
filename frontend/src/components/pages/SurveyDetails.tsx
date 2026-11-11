import { useParams } from "react-router";
import useFetch from "@/hooks/useFetch";
import Survey from "../entities/Survey";
import { Box } from "@chakra-ui/react";
import CommentSection from "../entities/CommentSection";
import type SurveyParams from "@/types/SurveyParams";
import type { SurveySchema } from "@/types/SurveySchemas";

const SurveyDetails = () => {
    const params = useParams<SurveyParams>();

    const {
        data: survey,
        error,
        loading,
    } = useFetch<SurveySchema>(`http://localhost:8000/survey/${params.id}`);

    if (loading) return <p>Loading survey...</p>;
    if (error) return <p>Error loading survey: {error.message}</p>;
    if (!survey) return <p>Survey not found.</p>;

    return (
        <Box w="100%" m="auto">
            <Survey survey={survey} details={true} />
            <CommentSection entityId={params.id!} entityType={"survey"} />
        </Box>
    );
};

export default SurveyDetails;
