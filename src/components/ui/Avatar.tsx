import React from "react";
import { View, StyleSheet, Image } from "react-native";

import { useTheme } from "theme/useTheme";
import placeholder from "../../../assets/placeholders/history.avif";

export interface AvatarProps {
    size?: number;
}

const Avatar: React.FC<AvatarProps> = ({ size = 50 }) => {
    const { theme } = useTheme();

    const styles = StyleSheet.create({
        ring: {
            width: size,
            height: size,
            borderRadius: 33,
            padding: 3,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: theme.colors.primary,
        },

        ball: {
            width: "100%",
            height: "100%",
            borderRadius: 30,
            padding: 2,
            backgroundColor: theme.colors?.background ?? "#FFFFFF",
        },

        ballImage: {
            width: "100%",
            height: "100%",
            borderRadius: 30,
        },
    });

    return (
        <View style={styles.ring}>
            <View style={styles.ball}>
                <Image
                    source={placeholder}
                    style={styles.ballImage}
                    resizeMode="cover"
                />
            </View>
        </View>
    );
};

export default Avatar;
