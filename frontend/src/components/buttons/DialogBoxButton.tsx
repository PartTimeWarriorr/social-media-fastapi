import { Button, CloseButton, Dialog, Portal, HStack } from "@chakra-ui/react";
import { useState } from "react";

interface DialogBoxButtonProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    openText: string;
    title: string;
    cancelText: string;
    confirmText?: string;
    formId?: string;
    headerAction?: React.ReactNode;
    children: React.ReactNode;
}

const DialogBoxButton = ({
    open,
    onOpenChange,
    openText,
    title,
    cancelText,
    headerAction = <></>,
    confirmText = "Confirm",
    formId,
    children,
}: DialogBoxButtonProps) => {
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
            <Dialog.Trigger asChild>
                <Button variant="outline" size="sm">
                    {openText}
                </Button>
            </Dialog.Trigger>
            <Portal>
                <Dialog.Backdrop />
                <Dialog.Positioner>
                    <Dialog.Content>
                        <Dialog.Header>
                            {/* <Dialog.Title>{title}</Dialog.Title> */}
                            <HStack align={"center"} justifyContent={"space-between"} w={"90%"}>
                                <Dialog.Title>{title}</Dialog.Title>
                                {headerAction}
                            </HStack>
                        </Dialog.Header>
                        <Dialog.Body>{children}</Dialog.Body>
                        <Dialog.Footer>
                            {/* <Dialog.ActionTrigger asChild>
                                <Button variant="outline">{cancelText}</Button>
                            </Dialog.ActionTrigger> */}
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

export default DialogBoxButton;
