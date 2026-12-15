import React, { type ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "theme/useTheme";

export interface TabLayoutProps {
    children?: ReactNode;
}

const TabLayout: React.FC<TabLayoutProps> = ({ children }) => {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    const styles = StyleSheet.create({
        container: {
            marginTop: insets.top,
            marginBottom: insets.bottom + theme.spacing.xs,
            width: "100%",
            alignItems: "center",
        },
    });

    return (
        <ScrollView showsVerticalScrollIndicator style={{ width: "100%" }}>
            <View style={styles.container}>{children}</View>
        </ScrollView>
    );
};

export default TabLayout;
