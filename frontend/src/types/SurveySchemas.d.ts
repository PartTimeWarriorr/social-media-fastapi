import type UserSchema from "./UserSchema";

export type SurveySchema = {
    id: string;
    title: string;
    content: string;
    creator_id: string;
    creator: UserSchema;
    created_at: string;
    options: Array<string>;
};

export type SurveyResultsSchema = {
    id: string;
    title: string;
    total_votes: string;
    options: Array<{ id: string; text: string; votes: string; percentage: string }>;
};
