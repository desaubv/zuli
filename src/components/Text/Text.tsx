import React, { type ReactNode } from "react";
import {
    Text as RNText,
    View,
    StyleSheet,
    type TextProps as RNTextProps,
    type StyleProp,
    type TextStyle,
    type ViewStyle,
    type DimensionValue,
} from "react-native";

import { useTheme } from "theme/useTheme";
import type { ThemeFontKey } from "theme/themes";
import SkeletonText from "../sketeton/SkeletonText";

export interface TextProps extends RNTextProps {
    children?: ReactNode;
    variant?: "primary" | "secondary";
    font?: "default" | ThemeFontKey;
    style?: StyleProp<TextStyle>;
    loading?: boolean;
    skeletonWidth?: DimensionValue;
}

const Text: React.FC<TextProps> = ({
    children,
    variant = "primary",
    font = "default",
    style,
    loading = false,
    ellipsizeMode = "tail",
    numberOfLines,
    skeletonWidth = "100%",
    ...props
}) => {
    const { theme } = useTheme();

    const defaultFont: ThemeFontKey = "regular";

    const styles = StyleSheet.create({
        text: {
            color:
                variant === "secondary"
                    ? theme.colors.text.secondary
                    : theme.colors.text.text,
            fontSize: theme.text.baseSize,
            fontFamily:
                font === "default"
                    ? theme.text.fonts[defaultFont]
                    : theme.text.fonts[font],
        },

        skeletonContainer: {
            minHeight: theme.text.baseSize * 1.2,
            justifyContent: "center",
        },
    });

    if (loading) {
        return (
            <View style={[styles.skeletonContainer, style as StyleProp<ViewStyle>]}>
                <SkeletonText
                    width={skeletonWidth}
                    numberOfLines={numberOfLines ?? 1}
                    fontSize={theme.text.baseSize}
                />
            </View>
        );
    }

    return (
        <RNText
            style={[styles.text, style]}
            numberOfLines={numberOfLines}
            ellipsizeMode={ellipsizeMode}
            {...props}
        >
            {children}
        </RNText>
    );
};

export default Text;
