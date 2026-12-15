import React from "react";
import {
    View,
    StyleSheet,
    type DimensionValue,
    type StyleProp,
    type ViewStyle,
    type TextStyle,
} from "react-native";
import Text from "components/Text/Text";

export interface LineProps {
    width?: DimensionValue;
    thickness?: number;
    color?: string;

    bottom?: number;
    top?: number;

    text?: string;
    textPosition?: "start" | "center" | "end";
    textColor?: string;
    textStyle?: StyleProp<TextStyle>;

    style?: StyleProp<ViewStyle>;
}

export default function Line({
    width = "100%",
    thickness = 1,
    color = "#D8E1EA",

    bottom = 0,
    top = 0,

    text,
    textPosition = "center",
    textColor = "#53677D",
    textStyle,

    style,
}: LineProps) {
    const styles = StyleSheet.create({
        container: {
            flexDirection: "row",
            alignItems: "center",
        },

        line: {
            marginTop: top ?? 0,
            marginBottom: bottom ?? 0,
            alignSelf: "center",
        },

        flexLine: {
            flex: 1,
        },

        centerLine: {
            marginHorizontal: 12,
        },

        text: {
            fontSize: 16,
        },
    });

    if (!text) {
        return (
            <View
                style={[
                    styles.line,
                    {
                        width,
                        height: thickness,
                        backgroundColor: color,
                    },
                    style,
                ]}
            />
        );
    }

    return (
        <View style={[styles.container, { width }, style]}>
            {textPosition === "start" || textPosition === "center" ? (
                <View
                    style={[
                        styles.line,
                        styles.flexLine,
                        textPosition === "center" && styles.centerLine,
                        {
                            height: thickness,
                            backgroundColor: color,
                        },
                    ]}
                />
            ) : null}

            <Text style={[styles.text, { color: textColor }, textStyle]}>
                {text}
            </Text>

            {textPosition === "end" || textPosition === "center" ? (
                <View
                    style={[
                        styles.line,
                        styles.flexLine,
                        textPosition === "center" && styles.centerLine,
                        {
                            height: thickness,
                            backgroundColor: color,
                        },
                    ]}
                />
            ) : null}
        </View>
    );
}
