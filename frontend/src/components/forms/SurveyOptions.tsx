import { Button, Text, Input, HStack, CloseButton, VStack } from "@chakra-ui/react";
import { useState } from "react";
const MAX_OPTIONS = 5;

interface SurveyOptionsProps {
    options: Array<{ id: string; value: string }>;
    onUpdate: (options: Array<{ id: string; value: string }>) => void;
}

const SurveyOptions = ({ options, onUpdate }: SurveyOptionsProps) => {
    const handleUpdated = (id: string, value: string) => {
        onUpdate(options.map((op) => (op.id === id ? { ...op, value: value } : op)));
    };
    const handleDeleted = (id: string) => {
        onUpdate(options.filter((op) => op.id !== id));
    };

    const addOption = () => {
        if (options.length >= MAX_OPTIONS) {
            console.error("Too many options!");
        } else {
            onUpdate([...options, { id: crypto.randomUUID(), value: "" }]);
        }
    };

    return (
        <>
            <HStack
                border="solid black 1px"
                p="0.25rem"
                borderRadius="4px"
                display="flex"
                spaceX="14rem"
            >
                <Text>Survey options:</Text>
                <Button disabled={options.length >= MAX_OPTIONS} onClick={addOption}>
                    Add option +
                </Button>
            </HStack>
            <VStack>
                {options.map((op) => (
                    <Option
                        key={op.id}
                        id={op.id}
                        value={op.value}
                        onUpdate={handleUpdated}
                        onDelete={handleDeleted}
                    />
                ))}
            </VStack>
        </>
    );
};

export default SurveyOptions;

interface OptionProps {
    id: string;
    value: string;
    onUpdate: (id: string, value: string) => void;
    onDelete: (id: string) => void;
}

const Option = ({ id, value, onUpdate, onDelete }: OptionProps) => {
    return (
        <HStack gap="1rem">
            <Input value={value} onChange={(e) => onUpdate(id, e.target.value)} required />
            <CloseButton onClick={() => onDelete(id)} />
        </HStack>
    );
};
