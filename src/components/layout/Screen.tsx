import React, { type ReactNode } from "react";
import {
    View,
    ScrollView,
    StyleSheet,
    type StyleProp,
    type ViewStyle,
} from "react-native";
import {
    SafeAreaView,
    type SafeAreaViewProps,
} from "react-native-safe-area-context";
import { useTheme } from "theme/useTheme";

export interface ScreenLayoutProps extends SafeAreaViewProps {
    children?: ReactNode;
    scroll?: boolean;
    centered?: boolean;
    style?: StyleProp<ViewStyle>;
    contentStyle?: StyleProp<ViewStyle>;
}

const ScreenLayout: React.FC<ScreenLayoutProps> = ({
    children,
    scroll = true,
    centered = false,
    style,
    contentStyle,
    ...props
}) => {
    const { theme } = useTheme();

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.colors.background,
        },

        content: {
            flexGrow: 1,

            ...(centered && {
                alignItems: "center",
                justifyContent: "center",
            }),
        },
    });

    if (scroll) {
        return (
            <SafeAreaView style={[styles.container, style]} {...props}>
                <ScrollView
                    contentContainerStyle={[styles.content, contentStyle]}
                >
                    {children}
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, style]} {...props}>
            <View style={[styles.content, contentStyle]}>{children}</View>
        </SafeAreaView>
    );
};

export default ScreenLayout;
