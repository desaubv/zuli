import React, { useEffect, type ReactNode } from "react";
import {
    Modal as ModalRN,
    StyleSheet,
    Pressable,
    useWindowDimensions,
    View,
    type ModalProps as RNModalProps,
    type StyleProp,
    type ViewStyle,
} from "react-native";
import { X } from "lucide-react-native";

import Title from "components/Text/Title";
import Button from "components/ui/Button";
import { useTheme } from "theme/useTheme";

export interface ModalProps {
    isOpen?: boolean;
    setIsOpen?: (open: boolean) => void;
    animationType?: RNModalProps["animationType"];
    showCloseButton?: boolean;
    closeOnBackdropPress?: boolean;
    title?: string;
    bgStyle?: StyleProp<ViewStyle>;
    modalStyle?: StyleProp<ViewStyle>;
    onClose?: () => void;
    children?: ReactNode;
    statusBarTranslucent?: boolean;
}

const Modal: React.FC<ModalProps> = ({
    isOpen = false,
    setIsOpen = () => {},
    animationType = "fade",
    showCloseButton = true,
    closeOnBackdropPress = false,
    title,
    bgStyle,
    modalStyle,
    onClose = () => {},
    children,
    statusBarTranslucent,
}) => {
    const { theme } = useTheme();
    const { width } = useWindowDimensions();

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        if (typeof window !== "undefined" && window.addEventListener) {
            window.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            if (typeof window !== "undefined" && window.removeEventListener) {
                window.removeEventListener("keydown", handleKeyDown);
            }
        };
    }, [isOpen, setIsOpen]);

    const isMobile = width < 768;

    const handleClose = () => {
        setIsOpen(false);
        onClose();
    };

    const style = StyleSheet.create({
        modalContainer: {
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(0,0,0,0.5)",
            cursor: "default" as ViewStyle["cursor"],
        },

        header: {
            width: "100%",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-end",
        },

        modalContent: {
            width: isMobile ? "85%" : "50%",
            maxWidth: !isMobile ? 650 : undefined,
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            paddingVertical: theme.spacing.md,
            paddingHorizontal: theme.spacing.sm,
            paddingTop: showCloseButton ? 0 : theme.spacing.md,
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border,
            borderWidth: 1,
            borderRadius: theme.radius.md,
            cursor: "default" as ViewStyle["cursor"],
        },
        closeIcon: {
            marginVertical: theme.spacing.xs,
            opacity: showCloseButton ? 1 : 0,
        },
        title: {
            marginVertical: theme.spacing.md,
        },
    });

    return (
        <ModalRN
            transparent
            visible={isOpen}
            animationType={animationType}
            onRequestClose={handleClose}
            statusBarTranslucent={statusBarTranslucent}
        >
            <Pressable
                style={[style.modalContainer, bgStyle]}
                onPress={closeOnBackdropPress ? handleClose : undefined}
            >
                <Pressable
                    style={[style.modalContent, modalStyle]}
                    onPress={(event) => event.stopPropagation()}
                >
                    <View style={style.header}>
                        <Button
                            iconSize={22}
                            icon={X}
                            style={{ opacity: 0 }}
                            disabled
                        />
                        {title ? (
                            <Title style={style.title}>{title}</Title>
                        ) : null}
                        <Button
                            variant="ghost"
                            iconSize={22}
                            iconColor={theme.colors.text.text}
                            onPress={handleClose}
                            icon={X}
                            style={style.closeIcon}
                            disabled={!showCloseButton}
                        />
                    </View>

                    {children}
                </Pressable>
            </Pressable>
        </ModalRN>
    );
};

export default Modal;
