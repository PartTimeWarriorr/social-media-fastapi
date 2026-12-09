import type { SurveyResultsSchema } from "@/types/SurveySchemas";
import { Box, HStack, Text, VStack } from "@chakra-ui/react";

type SurveyResultsProps = {
    results: SurveyResultsSchema
};

const SurveyResults = ({ results }: SurveyResultsProps) => {
    const totalVotes = results.total_votes;

    return (
        <VStack align="stretch" gap="4" mt="3" w="100%">
            <HStack justify="space-between">
                <Text fontWeight="bold" fontSize="lg">
                    Results
                </Text>

                <Text color="gray.500" fontSize="sm">
                    {totalVotes} {totalVotes === 1 ? "vote" : "votes"}
                </Text>
            </HStack>

            {results.options.map((option) => {
                const percentage =
                    totalVotes === 0
                        ? 0
                        : (option.votes / totalVotes) * 100;

                return (
                    <VStack
                        key={option.id}
                        align="stretch"
                        gap="1"
                        w="100%"
                    >
                        <HStack justify="space-between">
                            <Text fontWeight="medium">
                                {option.text}
                            </Text>

                            <Text fontWeight="semibold">
                                {Math.round(percentage)}%
                            </Text>
                        </HStack>

                        <Box
                            w="100%"
                            h="12px"
                            bg="gray.200"
                            borderRadius="full"
                            overflow="hidden"
                        >
                            <Box
                                h="100%"
                                w={`${percentage}%`}
                                bg="green.focusRing"
                                borderRadius="full"
                                transition="width 0.5s ease"
                            />
                        </Box>

                        <Text fontSize="xs" color="gray.500">
                            {option.votes}{" "}
                            {option.votes === 1 ? "vote" : "votes"}
                        </Text>
                    </VStack>
                );
            })}
        </VStack>
    );
};

export default SurveyResults;