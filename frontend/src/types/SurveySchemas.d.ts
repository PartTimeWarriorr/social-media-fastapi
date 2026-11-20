import type UserSchema from "./UserSchemas";

export type SurveySchema = {
    id: string;
    title: string;
    content: string;
    creator_id: string;
    creator: UserSchema;
    created_at: string;
    options: Array<SurveyOption>;
};

export type SurveyResultsSchema = {
    id: string;
    title: string;
    total_votes: number;
    options: Array<{ id: string; text: string; votes: bumber; percentage: string }>;
};

export type SurveyOption = {
    id: string;
    survey_id: string;
    text: string;
};
