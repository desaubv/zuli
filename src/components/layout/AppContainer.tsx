import React, { type ReactNode } from "react";
import {
    View,
    StyleSheet,
    useWindowDimensions,
    type StyleProp,
    type ViewStyle,
} from "react-native";

export interface AppContainerProps {
    children?: ReactNode;
    style?: StyleProp<ViewStyle>;
}

const AppContainer: React.FC<AppContainerProps> = ({ children, style }) => {
    const { width } = useWindowDimensions();

    const isMobile = width < 768;

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            padding: isMobile ? 10 : 24,
        },
    });

    return <View style={[styles.container, style]}>{children}</View>;
};

export default AppContainer;
