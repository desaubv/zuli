import React from "react";
import {
    View,
    Pressable,
    StyleSheet,
    type StyleProp,
    type ViewStyle,
    type TextStyle,
} from "react-native";
import { Check } from "lucide-react-native";
import Text from "components/Text/Text";
import { useTheme } from "theme/useTheme";

export interface CheckboxProps {
    label?: string;
    value?: boolean;
    onValueChange?: (value: boolean) => void;
    disabled?: boolean;
    style?: StyleProp<ViewStyle>;
    color?: string;
    iconColor?: string;
    labelStyle?: StyleProp<TextStyle>;
}

export default function Checkbox({
    label,
    value = false,
    onValueChange,
    disabled = false,
    style,
    color,
    iconColor,
    labelStyle,
}: CheckboxProps) {
    const { theme } = useTheme();

    const handlePress = () => {
        if (!disabled) {
            onValueChange?.(!value);
        }
    };

    const selectedColor = color ?? theme.colors.primary;
    const selectedIconColor = iconColor ?? "white";

    const styles = StyleSheet.create({
        container: {
            minHeight: 48,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 8,
        },

        label: {
            flex: 1,
            fontSize: theme.text.baseSize,
            color: "#26384A",
            marginRight: 16,
        },

        checkbox: {
            width: 24,
            height: 24,
            borderWidth: 2,
            borderColor: selectedColor,
            borderRadius: 6,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#FFFFFF",
        },

        checked: {
            backgroundColor: selectedColor,
            borderColor: selectedColor,
        },

        disabled: {
            opacity: 0.5,
        },
    });

    return (
        <Pressable
            onPress={handlePress}
            disabled={disabled}
            style={[styles.container, disabled && styles.disabled, style]}
        >
            <Text style={[styles.label, labelStyle]}>{label}</Text>

            <View style={[styles.checkbox, value && styles.checked]}>
                {value && (
                    <Check
                        size={18}
                        color={selectedIconColor}
                        strokeWidth={3}
                    />
                )}
            </View>
        </Pressable>
    );
}
