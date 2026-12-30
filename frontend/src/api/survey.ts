import type { CommentSchema } from "@/types/CommentSchemas";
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
    });
};

export const getSurveyById = (id: number) => {
    return apiRequest<SurveySchema>(`/survey/${id}`, {});
};

export const updateSurvey = (id: number, data: { content: string }) => {
    return apiRequest<SurveySchema>(`/survey/${id}`, {
        method: "PATCH",
        body: data,
    });
};

export const deleteSurvey = (id: number) => {
    return apiRequest<void>(`/survey/${id}`, {
        method: "DELETE",
    });
};

// TODO: change this to not require auth
export const getSurveyResults = (id: number) => {
    return apiRequest<SurveyResultsSchema>(`/survey/${id}/results`, {});
};

export const getSurveyOwnVote = (id: number) => {
    return apiRequest<SurveyOption>(`/survey/${id}/own-vote`, {});
};

export const voteOnSurvey = (id: number, data: { optionId: number }) => {
    return apiRequest<SurveySchema>(`/survey/${id}/vote`, {
        method: "POST",
        body: { option_id: data.optionId },
    });
};

export const getPublicSurveys = (page: number = 1, limit: number = 20) => {
    return apiRequest<SurveySchema[]>(`/survey/?page=${page}&limit=${limit}`, {});
};
