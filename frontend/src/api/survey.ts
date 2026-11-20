import { apiRequest } from "./requests";
import type { SurveySchema } from "@/types/SurveySchemas";
import type { SurveyResultsSchema } from "@/types/SurveySchemas";
import type { SurveyOption } from "@/types/SurveySchemas";

// Survey
export const createSurvey = (data: {
    title: string;
    content: string;
    options: Array<string>;
    groupId?: string;
}) => {
    return apiRequest<SurveySchema>("/survey/", {
        method: "POST",
        body: data,
        requireAuth: true,
    });
};

export const updateSurvey = (id: string, data: { content: string }) => {
    return apiRequest<SurveySchema>(`/survey/${id}`, {
        method: "PATCH",
        body: data,
        requireAuth: true,
    });
};

export const deleteSurvey = (id: string) => {
    return apiRequest<void>(`/survey/${id}`, {
        method: "DELETE",
        requireAuth: true,
    });
};

// TODO: change this to not require auth
export const getSurveyResults = (id: string) => {
    return apiRequest<SurveyResultsSchema>(`/survey/${id}/results`, {
        requireAuth: true,
    });
};

export const getSurveyOwnVote = (id: string) => {
    return apiRequest<SurveyOption>(`/survey/${id}/own-vote`, {
        requireAuth: true,
    });
};

export const voteOnSurvey = (id: string, data: { optionId: string }) => {
    return apiRequest<SurveySchema>(`/survey/${id}/vote`, {
        method: "POST",
        body: { option_id: data.optionId },
        requireAuth: true,
    });
};
