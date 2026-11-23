import { Button, CloseButton, Dialog, Portal } from "@chakra-ui/react";

interface DialogBoxButtonProps {
    open: boolean;
    onOpenChange?: (open: boolean) => void;
    openText: string;
    title: string;
    cancelText: string;
    confirmText?: string;
    formId?: string;
    children: React.ReactNode;
}

const DialogBoxButton = ({
    open = false,
    onOpenChange,
    openText,
    title,
    cancelText,
    confirmText = "Confirm",
    formId,
    children,
}: DialogBoxButtonProps) => {
    return (
        <Dialog.Root
            open={open}
            onOpenChange={(details) => onOpenChange?.(details.open)}
            lazyMount
            unmountOnExit
        >
            <Dialog.Trigger asChild>
                <Button variant="solid" size="sm">
                    {openText}
                </Button>
            </Dialog.Trigger>
            <Portal>
                <Dialog.Backdrop />
                <Dialog.Positioner>
                    <Dialog.Content>
                        <Dialog.Header>
                            <Dialog.Title>{title}</Dialog.Title>
                        </Dialog.Header>
                        <Dialog.Body>{children}</Dialog.Body>
                        <Dialog.Footer>
                            <Dialog.ActionTrigger asChild>
                                <Button variant="outline">{cancelText}</Button>
                            </Dialog.ActionTrigger>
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
