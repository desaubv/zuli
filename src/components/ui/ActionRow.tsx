import React, { type ReactNode } from "react";
import {
    TouchableOpacity,
    View,
    StyleSheet,
    Linking,
    type DimensionValue,
    type StyleProp,
    type ViewStyle,
    type TextStyle,
} from "react-native";
import { useRouter, type Href } from "expo-router";
import { ChevronRight, type LucideIcon } from "lucide-react-native";

import { useTheme } from "theme/useTheme";
import Text from "components/Text/Text";

export interface ActionRowProps {
    children?: ReactNode;
    href?: Href | string;
    onPress?: () => void;

    iconLeft?: LucideIcon;
    iconRight?: LucideIcon | null;

    width?: DimensionValue;
    iconSize?: number;
    iconStrokeWidth?: number;

    disabled?: boolean;

    style?: StyleProp<ViewStyle>;
    textStyle?: StyleProp<TextStyle>;
}

const ActionRow: React.FC<ActionRowProps> = ({
    children,
    href,
    onPress,

    iconLeft,
    iconRight = ChevronRight,

    width,
    iconSize = 20,
    iconStrokeWidth = 2,

    disabled = false,

    style,
    textStyle,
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

        if (onPress) {
            onPress();
        }
    };

    const iconColor = theme.colors.primary;

    const renderIcon = (IconComponent?: LucideIcon | null) => {
        if (!IconComponent) return null;

        return (
            <IconComponent
                size={iconSize}
                strokeWidth={iconStrokeWidth}
                color={iconColor}
            />
        );
    };

    const styles = StyleSheet.create({
        button: {
            width: width ?? "100%",
            paddingVertical: theme.spacing.sm,

            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",

            backgroundColor: "transparent",

            outlineWidth: theme.thicknesses.none,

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

        text: {
            color: iconColor,
            fontSize: theme.text.baseSize,
        },
    });

    return (
        <TouchableOpacity
            onPress={handlePress}
            disabled={disabled}
            activeOpacity={0.7}
            style={[styles.button, style]}
        >
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    gap: 5,
                }}
            >
                {iconLeft && (
                    <View style={[styles.icon, styles.iconLeft]}>
                        {renderIcon(iconLeft)}
                    </View>
                )}

                {children && (
                    <Text style={[styles.text, textStyle]}>
                        {children}
                    </Text>
                )}
            </View>

            {iconRight && (
                <View style={[styles.icon, styles.iconRight]}>
                    {renderIcon(iconRight)}
                </View>
            )}
        </TouchableOpacity>
    );
};

export default ActionRow;
