import React, { type ReactNode } from "react";
import {
    TouchableOpacity,
    View,
    StyleSheet,
    Linking,
    type StyleProp,
    type ViewStyle,
    type TextStyle,
} from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { useRouter, type Href } from "expo-router";

import { useTheme } from "theme/useTheme";
import type { Theme, ThemeFontKey } from "theme/themes";
import Text from "components/Text/Text";

export interface ButtonProps {
    children?: ReactNode;
    href?: Href | string;
    onPress?: () => void;
    onPressIn?: () => void;

    variant?: "primary" | "secondary" | "ghost" | "custom";
    fontSize?: "default" | number;
    font?: "default" | ThemeFontKey;

    iconLeft?: LucideIcon;
    iconRight?: LucideIcon;
    icon?: LucideIcon;
    iconTop?: LucideIcon;

    iconSize?: number;
    iconStrokeWidth?: number;
    iconColor?: string;

    backgroundColor?: string;
    contentColor?: string;

    numberOfLines?: number;

    disabled?: boolean;
    radius?: keyof Theme["radius"];

    style?: StyleProp<ViewStyle>;
    textStyle?: StyleProp<TextStyle>;
    customStyle?: StyleProp<ViewStyle>;
}

const Button: React.FC<ButtonProps> = ({
    children,
    href,
    onPress,
    onPressIn,

    variant = "primary",
    fontSize = "default",
    font = "default",

    iconLeft,
    iconRight,
    icon,
    iconTop,

    iconSize = 20,
    iconStrokeWidth = 2,
    iconColor,

    backgroundColor,
    contentColor,

    numberOfLines = 1,

    disabled = false,
    radius = "sm",

    style,
    textStyle,
    customStyle,
}) => {
    const { theme } = useTheme();
    const router = useRouter();

    const handlePress = async () => {
        if (disabled) return;

        if (href) {
            if (
                typeof href === "string" &&
                (href.startsWith("http://") || href.startsWith("https://"))
            ) {
                await Linking.openURL(href);
            } else {
                router.push(href as Href);
            }

            return;
        }

        onPress?.();
    };

    const isIconOnly = Boolean(icon && !children);

    const isPrimary = variant === "primary";
    const isSecondary = variant === "secondary";
    const isGhost = variant === "ghost";
    const isCustom = variant === "custom";

    const finalBackground = isPrimary
        ? backgroundColor ?? theme.colors.primary
        : "transparent";

    const finalContent = isPrimary
        ? contentColor ?? theme.colors.text.button
        : isSecondary
            ? backgroundColor ?? theme.colors.primary
            : isGhost
                ? contentColor ?? theme.colors.primary
                : contentColor ?? theme.colors.primary;

    const finalBorder = isPrimary
        ? finalBackground
        : isSecondary
            ? backgroundColor ?? theme.colors.primary
            : isCustom
                ? backgroundColor ?? "transparent"
                : "transparent";

    const colorIcon = iconColor ?? finalContent;

    const renderIcon = (IconComponent?: LucideIcon) => {
        if (!IconComponent) return null;

        return (
            <IconComponent
                size={iconSize}
                strokeWidth={iconStrokeWidth}
                color={colorIcon}
            />
        );
    };

    const styles = StyleSheet.create({
        button: {
            minHeight: 48,

            paddingHorizontal: isIconOnly
                ? theme.spacing.md
                : theme.spacing.lg,

            paddingVertical: theme.spacing.sm,

            borderRadius: theme.radius[radius] ?? theme.radius.sm,

            flexDirection: iconTop ? "column" : "row",

            alignItems: "center",
            justifyContent: "center",

            backgroundColor: finalBackground,

            borderWidth: isGhost ? 0 : theme.thicknesses.sm,

            borderColor: finalBorder,

            opacity: disabled ? 0.5 : 1,
        },

        icon: {
            alignItems: "center",
            justifyContent: "center",
        },

        iconLeft: {
            marginRight: theme.spacing.sm,
        },

        iconRight: {
            marginLeft: theme.spacing.sm,
        },

        iconTop: {
            alignItems: "center",
            justifyContent: "center",
            marginBottom: children ? theme.spacing.xs : 0,
        },

        text: {
            color: finalContent,

            fontSize:
                fontSize === "default" ? theme.text.baseSize : fontSize,
        },
    });

    return (
        <TouchableOpacity
            onPress={handlePress}
            onPressIn={onPressIn}
            disabled={disabled}
            activeOpacity={0.7}
            style={[styles.button, customStyle, style]}
        >
            {isIconOnly ? (
                <View style={styles.icon}>{renderIcon(icon)}</View>
            ) : (
                <>
                    {iconTop && (
                        <View style={styles.iconTop}>
                            {renderIcon(iconTop)}
                        </View>
                    )}

                    {iconLeft && (
                        <View style={[styles.icon, styles.iconLeft]}>
                            {renderIcon(iconLeft)}
                        </View>
                    )}

                    {children && (
                        <Text
                            font={font}
                            style={[styles.text, textStyle]}
                            numberOfLines={numberOfLines}
                        >
                            {children}
                        </Text>
                    )}

                    {iconRight && (
                        <View style={[styles.icon, styles.iconRight]}>
                            {renderIcon(iconRight)}
                        </View>
                    )}
                </>
            )}
        </TouchableOpacity>
    );
};

export default Button;
