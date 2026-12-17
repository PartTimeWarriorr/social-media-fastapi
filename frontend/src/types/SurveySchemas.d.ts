import type UserSchema from "./UserSchemas";

export type SurveySchema = {
    id: number;
    title: string;
    content: string;
    creator_id: number;
    creator: UserSchema;
    created_at: string;
    edited_at: string?;
    options: Array<SurveyOption>;
};

export type SurveyResultsSchema = {
    id: number;
    title: string;
    total_votes: number;
    options: Array<{ id: string; text: string; votes: bumber; percentage: string }>;
};

export type SurveyOption = {
    id: number;
    survey_id: number;
    text: string;
};
