
import React from "react";
import {
    TouchableOpacity,
    View,
    StyleSheet,
    Linking
} from "react-native";

import { useTheme } from "theme/useTheme";
import { useRouter } from "expo-router";
import Text from "components/Text/Text";


const Button = ({
    children,
    href,
    onPress,
    onPressIn,

    variant = "primary",
    fontSize="default",
    font="default",

    iconLeft,
    iconRight,
    icon,
    iconTop,

    iconSize = 20,
    iconStrokeWidth = 2,
    iconColor,

    numberOfLines=1,

    disabled = false,
    radius = "sm",

    style,
    textStyle,
    customStyle
}) => {

    const { theme } = useTheme();
    const router = useRouter();

    const handlePress = async () => {
        if (disabled) {
            return;
        }

        if (href) {
            if (
                href.startsWith("http://") ||
                href.startsWith("https://")
            ) {
                await Linking.openURL(href);
            } else {
                router.push(href);
            }

            return;
        }

        if (onPress) {
            onPress();
        }
    };

    const isIconOnly = icon && !children;

    const isPrimary = variant === "primary";
    const isSecondary = variant === "secondary";
    const isCustom = variant === "custom";
    const isGhost = variant === "ghost";

    const colorIcon = iconColor ?? (
        isPrimary
            ? theme.colors.text.button
            : theme.colors.primary
    );

    const renderIcon = (IconComponent) => {
        if (!IconComponent) {
            return null;
        }

        return (
            <IconComponent
                size={iconSize}
                strokeWidth={iconStrokeWidth}
                color={colorIcon}
            />
        );
    };

    const styles = StyleSheet.create({
        button: {
            minHeight: 48,

            paddingHorizontal: isIconOnly
                ? theme.spacing.md
                : theme.spacing.lg,

            paddingVertical: theme.spacing.sm,

            borderRadius: theme.radius[radius] ?? theme.radius.sm,

            flexDirection: iconTop ? "column" : "row",

            alignItems: "center",
            justifyContent: "center",

            backgroundColor:
                isPrimary
                    ? theme.colors.primary
                    : "transparent",

            outlineWidth:
                isGhost
                    ? theme.thicknesses.none
                    : theme.thicknesses.sm,

            outlineColor: theme.colors.primary,
            outlineStyle: "solid",

            opacity: disabled ? 0.5 : 1
        },

        icon: {
            alignItems: "center",
            justifyContent: "center"
        },

        iconLeft: {
            marginRight: theme.spacing.sm,
        },

        iconRight: {
            marginLeft: theme.spacing.sm,
        },

        iconTop: {
            alignItems: "center",
            justifyContent: "center",
            marginBottom: children ? theme.spacing.xs : 0,
        },

        text: {
            color: colorIcon,
            fontSize: 
                fontSize == "default" 
                    ? theme.text.baseSize 
                    : fontSize,
        }
    });

    return (
        <TouchableOpacity
            onPress={handlePress}
            onPressIn={onPressIn}
            disabled={disabled}
            activeOpacity={0.7}
            style={[styles.button, customStyle, style]}
        >

            {isIconOnly ? (

                <View style={styles.icon}>
                    {renderIcon(icon)}
                </View>

            ) : (

                <>
                    {iconTop && (
                        <View style={styles.iconTop}>
                            {renderIcon(iconTop)}
                        </View>
                    )}

                    {iconLeft && (
                        <View
                            style={[
                                styles.icon,
                                styles.iconLeft
                            ]}
                        >
                            {renderIcon(iconLeft)}
                        </View>
                    )}

                    {children && (
                        <Text
                            font={font}
                            style={[styles.text, textStyle]}
                            numberOfLines={numberOfLines}
                        >
                            {children}
                        </Text>
                    )}

                    {iconRight && (
                        <View
                            style={[
                                styles.icon,
                                styles.iconRight
                            ]}
                        >
                            {renderIcon(iconRight)}
                        </View>
                    )}
                </>

            )}

        </TouchableOpacity>
    );
};


export default Button;
