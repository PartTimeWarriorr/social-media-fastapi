import { Avatar, Card, HStack, Text, Heading, Button, Input } from "@chakra-ui/react";
import { useContext, useState } from "react";
import { useNavigate } from "react-router";
import AppContext from "@/AppContext";
import { deleteSurvey, updateSurvey } from "@/api/requests";
import type { SurveySchema } from "@/types/SurveySchemas";
import SurveyVoteForm from "../forms/SurveyVoteForm";

type SurveyProps = {
    survey: SurveySchema;
    details: boolean;
};

const Survey = ({ survey, details }: SurveyProps) => {
    const [content, setContent] = useState(survey.content);
    const [editing, setEditing] = useState(false);

    const { user } = useContext(AppContext)!;

    const isCreator = user?.id === survey.creator_id;

    const navigate = useNavigate();

    const handleClickSurvey = () => {
        if (!details) navigate(`/survey/${survey.id}`);
    };
    const handleClickUser = () => {
        navigate(`/user/${survey.creator.id}`);
    };

    const resetDraft = () => {
        setContent(survey.content);
    };

    const handleEdit = () => {
        resetDraft();
        setEditing(true);
    };
    const handleCancel = () => {
        resetDraft();
        setEditing(false);
    };
    const handleUpdate = async () => {
        try {
            const data = await updateSurvey(survey.id, { content });

            setContent(data.content);
            setEditing(false);
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async () => {
        try {
            await deleteSurvey(survey.id);
            navigate("/");
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <>
            <Card.Root width="40%" m="auto">
                <HStack justify="space-between" align="center" m="1rem">
                    <HStack
                        onClick={handleClickUser}
                        _hover={{ bg: "gray.300" }}
                        transition="all 0.2s ease"
                        m="1rem"
                        gap="3"
                        w="50%"
                        cursor="pointer"
                    >
                        <Avatar.Root size="lg">
                            <Avatar.Image
                                src={`http://127.0.0.1:8000/user/${survey.creator_id}/picture`}
                                alt={survey.creator.name}
                            />
                            <Avatar.Fallback />
                        </Avatar.Root>
                        <Text fontWeight="semibold">{survey.creator.name}</Text>
                    </HStack>
                    {details && isCreator && (
                        <HStack m="auto" gap="3">
                            <Button onClick={handleDelete}>Delete</Button>
                            {!editing && <Button onClick={handleEdit}>Edit</Button>}
                            {editing && (
                                <>
                                    <Button onClick={handleUpdate}>Update</Button>
                                    <Button onClick={handleCancel}>Cancel</Button>
                                </>
                            )}
                        </HStack>
                    )}
                </HStack>
                <Card.Body
                    onClick={handleClickSurvey}
                    _hover={!details ? { bg: "gray.300" } : {}}
                    transition="all 0.2s ease"
                    gap="0.5rem"
                    border="solid 1px black"
                    borderRadius="4px"
                    cursor="pointer"
                >
                    <Heading mt="-1rem">{survey.title}</Heading>
                    {editing ? (
                        <Input
                            onChange={(e) => setContent(e.target.value)}
                            type="text"
                            name="content"
                            value={content}
                            placeholder={content}
                        />
                    ) : (
                        <Text>{content}</Text>
                    )}
                    {!details ? (
                        <Text fontWeight="bolder" fontSize="1.5rem">Click to see options.</Text>
                    ) : (
                        <SurveyVoteForm surveyId={survey.id} options={survey.options} />
                    )}
                </Card.Body>
            </Card.Root>
        </>
    );
};

export default Survey;
