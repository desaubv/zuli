import React from "react";
import {
    StyleSheet,
    useWindowDimensions,
    View,
    type ModalProps as RNModalProps,
    type StyleProp,
    type ViewStyle,
} from "react-native";

import Button from "components/ui/Button";
import { useTheme } from "theme/useTheme";
import Modal from "./Modal";
import Text from "components/Text/Text";

export interface ModalConfirmProps {
    isOpen?: boolean;
    setIsOpen?: (open: boolean) => void;
    title?: string;
    content?: string;

    bgStyle?: StyleProp<ViewStyle>;
    modalStyle?: StyleProp<ViewStyle>;

    closeOnBackdropPress?: boolean;

    animationType?: RNModalProps["animationType"];
    cancelLabel?: string;
    confirmLabel?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
}

const ModalConfirm: React.FC<ModalConfirmProps> = ({
    isOpen = false,
    setIsOpen = () => {},
    title,
    content,

    bgStyle,
    modalStyle,

    closeOnBackdropPress = false,

    animationType = "fade",
    cancelLabel = "Cancelar",
    confirmLabel = "Confirmar",
    onConfirm = () => {},
    onCancel = () => {},
}) => {
    const { theme } = useTheme();
    const { width } = useWindowDimensions();

    const isMobile = width < 768;

    const handleConfirm = () => {
        onConfirm();
    };

    const handleCancel = () => {
        setIsOpen(false);
        onCancel();
    };

    const customStyles = StyleSheet.create({
        modal: {
            maxWidth: !isMobile ? 550 : undefined,
        },

        modalContent: {
            width: "100%",
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
        },
        modalText: {
            color: theme.colors.text.text,
            textAlign: "justify",
        },
        modalButtons: {
            flexDirection: "row",
            justifyContent: "space-between",
            gap: 10,
        },
        modalButton: {
            flex: 1,
            borderRadius: 8,
            alignItems: "center",
        },
    });

    return (
        <Modal
            isOpen={isOpen}
            setIsOpen={setIsOpen}
            animationType={animationType}
            showCloseButton={false}
            bgStyle={bgStyle}
            modalStyle={[modalStyle, customStyles.modal]}
            closeOnBackdropPress={closeOnBackdropPress}
            onClose={onCancel}
            title={title}
        >
            <View style={customStyles.modalContent}>
                <Text
                    style={[
                        customStyles.modalText,
                        content ? { marginBottom: 30 } : {},
                    ]}
                >
                    {content}
                </Text>
                <View style={customStyles.modalButtons}>
                    <Button
                        variant="secondary"
                        style={[customStyles.modalButton]}
                        onPress={handleCancel}
                    >
                        {cancelLabel}
                    </Button>

                    <Button
                        style={[customStyles.modalButton]}
                        onPress={handleConfirm}
                    >
                        {confirmLabel}
                    </Button>
                </View>
            </View>
        </Modal>
    );
};

export default ModalConfirm;
