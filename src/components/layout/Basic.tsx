import React, { type ReactNode } from "react";
import {
    View,
    StyleSheet,
    useWindowDimensions,
    type StyleProp,
    type ViewStyle,
} from "react-native";
import { useTheme } from "theme/useTheme";

export interface BasicLayoutProps {
    children?: ReactNode;
    style?: StyleProp<ViewStyle>;
}

const BasicLayout: React.FC<BasicLayoutProps> = ({
    children,
    style = {},
}) => {
    const { theme } = useTheme();
    const { width } = useWindowDimensions();

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.colors.surface,
            flexDirection: "column",

            width: width >= 768 ? "35%" : "100%",

            maxHeight: width >= 768 ? "90%" : "100%",

            alignItems: "center",
            justifyContent: "flex-start",
            paddingVertical: theme.spacing.md,

            borderRadius: theme.radius.lg,
        },
    });

    return <View style={[styles.container, style]}>{children}</View>;
};

export default BasicLayout;
