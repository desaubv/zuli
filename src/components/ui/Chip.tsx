import React, { type ReactNode } from "react";
import {
    Text,
    View,
    StyleSheet,
    type StyleProp,
    type ViewStyle,
    type TextStyle,
} from "react-native";

import { useTheme } from "theme/useTheme";
import type { Theme } from "theme/themes";

export interface ChipProps {
    children?: ReactNode;
    variant?: "primary" | "secondary";
    color?: string;
    disabled?: boolean;
    radius?: keyof Theme["radius"];
    style?: StyleProp<ViewStyle>;
    textStyle?: StyleProp<TextStyle>;
}

const Chip: React.FC<ChipProps> = ({
    children,
    variant = "primary",
    color,
    disabled = false,
    radius = "full",
    style,
    textStyle,
}) => {
    const { theme } = useTheme();

    const isSecondary = variant === "secondary";
    const baseColor = color ?? theme.colors.primary;

    const styles = StyleSheet.create({
        chip: {
            alignSelf: "flex-start",

            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.xs,

            borderRadius: theme.radius[radius] ?? theme.radius.full,

            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",

            backgroundColor: isSecondary ? "transparent" : `${baseColor}40`,

            outlineWidth: isSecondary
                ? theme.thicknesses.sm
                : theme.thicknesses.none,

            outlineColor: `${baseColor}`,

            outlineStyle: "solid",

            opacity: disabled ? 0.5 : 1,
        },

        text: {
            color: baseColor,
            fontSize: theme.text.smallSize,
        },
    });

    return (
        <View style={[styles.chip, style]}>
            <Text style={[styles.text, textStyle]}>{children}</Text>
        </View>
    );
};

export default Chip;
