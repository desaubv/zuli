import React from "react";
import {
    View,
    TouchableOpacity,
    StyleSheet,
    type StyleProp,
    type ViewStyle,
} from "react-native";
import type { LucideIcon } from "lucide-react-native";

import { useTheme } from "theme/useTheme";
import type { Theme } from "theme/themes";
import Text from "components/Text/Text";

export interface SegmentedOption<T extends string | number = string> {
    value: T;
    label: string;
    shortLabel?: string;
    icon?: LucideIcon;
}

export interface SegmentedControlProps<T extends string | number = string> {
    options?: SegmentedOption<T>[];
    selectedValue?: T;
    onValueChange?: (value: T) => void;
    style?: StyleProp<ViewStyle>;

    iconSize?: number;
    iconStrokeWidth?: number;

    custom?: boolean;
    customLabel?: string;
    customValue?: T;
}

function SegmentedControl<T extends string | number = string>({
    options = [],
    selectedValue,
    onValueChange,
    style,

    iconSize = 20,
    iconStrokeWidth = 2,

    custom = false,
    customLabel = "Custom",
    customValue = "custom" as T,
}: SegmentedControlProps<T>) {
    const { theme } = useTheme();
    const styles = createStyles(theme);

    const finalOptions: SegmentedOption<T>[] = custom
        ? [
              ...options,
              {
                  value: customValue,
                  label: customLabel,
              },
          ]
        : options;

    const renderOptionContent = (
        option: SegmentedOption<T>,
        isSelected: boolean
    ) => {
        if (isSelected) {
            return <Text style={styles.optionText}>{option.label}</Text>;
        }

        if (option.icon) {
            const Icon = option.icon;

            return (
                <Icon
                    size={iconSize}
                    strokeWidth={iconStrokeWidth}
                    color={theme.colors.text.secondary}
                />
            );
        }

        return (
            <Text style={styles.shortText}>
                {option.shortLabel ?? option.label}
            </Text>
        );
    };

    return (
        <View style={[styles.container, style]}>
            {finalOptions.map((option) => {
                const isSelected = selectedValue === option.value;

                return (
                    <TouchableOpacity
                        key={String(option.value)}
                        activeOpacity={0.7}
                        onPress={() => onValueChange?.(option.value)}
                        style={[
                            styles.option,
                            isSelected && styles.selectedOption,
                        ]}
                    >
                        {renderOptionContent(option, isSelected)}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        container: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: theme.colors.background,
            borderRadius: theme.radius?.md ?? 10,
            borderColor: theme.colors.border,
            borderWidth: 1,
            padding: 4,
            gap: 4,
        },

        option: {
            flex: 1,
            minHeight: 38,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
            borderRadius: theme.radius?.sm ?? 8,
        },

        selectedOption: {
            backgroundColor: theme.colors.primary + "3C",
            paddingHorizontal: theme.spacing.lg,
        },

        optionText: {
            fontWeight: "600",
            textAlign: "center",
            color: theme.colors.primary,
        },

        shortText: {
            fontWeight: "500",
            fontSize: 12,
            color: theme.colors.text.secondary,
            textAlign: "center",
        },
    });

export default SegmentedControl;
