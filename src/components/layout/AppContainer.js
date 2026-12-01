import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { useTheme } from 'theme/useTheme';

const AppContainer = ({ children, style }) => {
    const { width } = useWindowDimensions();
    const { theme } = useTheme();

    const isMobile = width < 768;

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            padding: isMobile ? 10 : 24,
        },
    });
    return (
        <View style={[styles.container, style]}>
            {children}
        </View>
    );
};

export default AppContainer;