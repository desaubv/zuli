import React, { useState, useCallback, type ReactNode } from "react";
import { View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
    NavigationBar,
    type NavigationLayoutInfo,
} from "components/navigation/NavigationBar";

export interface AppLayoutProps {
    children?: ReactNode;
    navigation?: ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children, navigation }) => {
    const insets = useSafeAreaInsets();

    const [layout, setLayout] = useState<
        Pick<NavigationLayoutInfo, "expanded" | "mobile" | "sidebarWidth" | "navbarHeight">
    >({
        expanded: true,
        mobile: false,
        sidebarWidth: 210,
        navbarHeight: 0,
    });

    const handleLayoutChange = useCallback((newLayout: NavigationLayoutInfo) => {
        setLayout(newLayout);
    }, []);

    const marginBottom = insets.bottom;
    const marginTop = insets.top + 5;

    const styles = StyleSheet.create({
        container: {
            flex: 1,
        },

        content: {
            margin: 5,
            flex: 1,

            marginLeft: layout.sidebarWidth === 0 ? 5 : layout.sidebarWidth,
            marginBottom:
                layout.navbarHeight === 0
                    ? marginBottom
                    : marginBottom + layout.navbarHeight,

            marginTop,
        },
    });

    return (
        <View style={styles.container}>
            <NavigationBar onLayoutChange={handleLayoutChange}>
                {navigation}
            </NavigationBar>

            <View style={styles.content}>{children}</View>
        </View>
    );
};

export default AppLayout;
