import { Button, CloseButton, Dialog, Portal, HStack } from "@chakra-ui/react";
import { useState } from "react";

interface DialogBoxProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    trigger: React.ReactNode;
    title: string;
    confirmText?: string;
    formId?: string;
    headerAction?: React.ReactNode;
    children: React.ReactNode;
}

const DialogBox = ({
    open,
    onOpenChange,
    trigger,
    title,
    headerAction = <></>,
    confirmText = "Confirm",
    formId,
    children,
}: DialogBoxProps) => {
    const [internalOpen, setInternalOpen] = useState(false);

    const isOpen = open ?? internalOpen;

    const handleOpenChange = (nextOpen: boolean) => {
        if (open === undefined) {
            setInternalOpen(nextOpen);
        }

        onOpenChange?.(nextOpen);
    };

    return (
        <Dialog.Root
            open={isOpen}
            onOpenChange={(details) => handleOpenChange?.(details.open)}
            lazyMount
            unmountOnExit
        >
            <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
            <Portal>
                <Dialog.Backdrop />
                <Dialog.Positioner>
                    <Dialog.Content>
                        <Dialog.Header>
                            <HStack align={"center"} justifyContent={"space-between"} w={"90%"}>
                                <Dialog.Title>{title}</Dialog.Title>
                                {headerAction}
                            </HStack>
                        </Dialog.Header>
                        <Dialog.Body>{children}</Dialog.Body>
                        <Dialog.Footer>
                            {formId && (
                                <Button type="submit" form={formId}>
                                    {confirmText}
                                </Button>
                            )}
                        </Dialog.Footer>
                        <Dialog.CloseTrigger asChild>
                            <CloseButton size="sm" />
                        </Dialog.CloseTrigger>
                    </Dialog.Content>
                </Dialog.Positioner>
            </Portal>
        </Dialog.Root>
    );
};

export default DialogBox;
