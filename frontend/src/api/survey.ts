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
        requireAuth: true,
    });
};

export const updateSurvey = (id: number, data: { content: string }) => {
    return apiRequest<SurveySchema>(`/survey/${id}`, {
        method: "PATCH",
        body: data,
        requireAuth: true,
    });
};

export const deleteSurvey = (id: number) => {
    return apiRequest<void>(`/survey/${id}`, {
        method: "DELETE",
        requireAuth: true,
    });
};

// TODO: change this to not require auth
export const getSurveyResults = (id: number) => {
    return apiRequest<SurveyResultsSchema>(`/survey/${id}/results`, {
        requireAuth: true,
    });
};

export const getSurveyOwnVote = (id: number) => {
    return apiRequest<SurveyOption>(`/survey/${id}/own-vote`, {
        requireAuth: true,
    });
};

export const voteOnSurvey = (id: number, data: { optionId: number }) => {
    return apiRequest<SurveySchema>(`/survey/${id}/vote`, {
        method: "POST",
        body: { option_id: data.optionId },
        requireAuth: true,
    });
};

export const getPublicSurveys = (page: number = 1, limit: number = 20) => {
    return apiRequest<SurveySchema[]>(`/survey/?page=${page}&limit=${limit}`, {
        requireAuth: false,
    });
};

export const getSurveyComments = (id: number, page: number = 1, limit: number = 20) => {
    return apiRequest<CommentSchema[]>(`/survey/${id}/comments`, {
        requireAuth: false,
    });
};
