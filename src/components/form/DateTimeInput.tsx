import React, { useState } from "react";
import {
    View,
    Pressable,
    StyleSheet,
    Platform,
    type StyleProp,
    type ViewStyle,
} from "react-native";
import DateTimePicker, {
    type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { X, type LucideIcon } from "lucide-react-native";

import { useTheme } from "theme/useTheme";
import type { Theme } from "theme/themes";
import { useFormField } from "./FormContext";
import Text from "components/Text/Text";

export type DateTimeMode = "date" | "time" | "datetime";

export interface DateTimeInputProps {
    name?: string;
    value?: string | Date | null;
    onChange?: (value: string) => void;

    label?: string;
    placeholder?: string;

    required?: boolean;
    requiredMessage?: string;

    disabled?: boolean;
    editable?: boolean;

    iconLeft?: LucideIcon;
    iconRight?: LucideIcon;
    onIconRightPress?: () => void;
    iconColor?: string;

    mode?: DateTimeMode;
    minimumDate?: Date;
    maximumDate?: Date;

    formatOptions?: Intl.DateTimeFormatOptions;

    height?: "sm" | "md" | "lg";
    radius?: keyof Theme["radius"];
    bgColor?: string;

    style?: StyleProp<ViewStyle>;
}

const pad = (value: number): string => String(value).padStart(2, "0");

const isValidDate = (date: unknown): date is Date =>
    date instanceof Date && !isNaN(date.getTime());

const formatDateValue = (
    date: Date,
    mode: DateTimeMode = "datetime"
): string => {
    if (!isValidDate(date)) return "";

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());

    if (mode === "date") {
        return `${year}-${month}-${day}`;
    }

    if (mode === "time") {
        return `${hours}:${minutes}`;
    }

    return `${year}-${month}-${day} ${hours}:${minutes}`;
};

const parseDateValue = (
    value: unknown,
    mode: DateTimeMode = "datetime"
): Date | null => {
    if (!value) return null;

    if (value instanceof Date) {
        return isValidDate(value) ? new Date(value) : null;
    }

    if (typeof value !== "string") return null;

    let date: Date;

    if (mode === "date") {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
        if (!match) return null;

        const [, year, month, day] = match;

        date = new Date(Number(year), Number(month) - 1, Number(day));

        if (
            date.getFullYear() !== Number(year) ||
            date.getMonth() !== Number(month) - 1 ||
            date.getDate() !== Number(day)
        ) {
            return null;
        }

        return date;
    }

    if (mode === "time") {
        const match = /^(\d{2}):(\d{2})$/.exec(value);
        if (!match) return null;

        const [, hours, minutes] = match;

        if (Number(hours) > 23 || Number(minutes) > 59) {
            return null;
        }

        date = new Date();
        date.setHours(Number(hours), Number(minutes), 0, 0);

        return date;
    }

    const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(value);
    if (!match) return null;

    const [, year, month, day, hours, minutes] = match;

    date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hours),
        Number(minutes)
    );

    if (
        date.getFullYear() !== Number(year) ||
        date.getMonth() !== Number(month) - 1 ||
        date.getDate() !== Number(day) ||
        date.getHours() !== Number(hours) ||
        date.getMinutes() !== Number(minutes)
    ) {
        return null;
    }

    return date;
};

const formatWebValue = (date: Date | null, mode: DateTimeMode): string => {
    if (!isValidDate(date)) return "";

    if (mode === "datetime") {
        return formatDateValue(date, mode).replace(" ", "T");
    }

    return formatDateValue(date, mode);
};

const toDate = (value: unknown, mode: DateTimeMode = "datetime"): Date => {
    if (value instanceof Date) {
        return isValidDate(value) ? value : new Date();
    }

    return parseDateValue(value, mode) ?? new Date();
};

export default function DateTimeInput({
    name,
    value,
    onChange,

    label,
    placeholder = "Seleccionar fecha y hora",

    required = false,
    requiredMessage = "Este campo es obligatorio.",

    disabled = false,
    editable = true,

    iconLeft: IconLeft,
    iconColor,

    mode = "datetime",
    minimumDate,
    maximumDate,

    formatOptions = {
        dateStyle: "medium",
        timeStyle: "short",
    },

    height = "md",
    radius = "md",
    bgColor,

    style,
}: DateTimeInputProps) {
    const { theme } = useTheme();

    const {
        value: formValue,
        onChangeText: setFormValue,
        error: formError,
    } = useFormField({
        name,
        required,
        requiredMessage,
    });

    const currentValue = (value ?? formValue ?? "") as string | Date;
    const handleChange =
        onChange ?? (setFormValue as ((val: string) => void) | undefined);

    const [visible, setVisible] = useState(false);
    const [tempDate, setTempDate] = useState<Date | null>(null);
    const [androidMode, setAndroidMode] = useState<"date" | "time">("date");

    const heights: Record<"sm" | "md" | "lg", number> = {
        sm: 35,
        md: 44,
        lg: 55,
    };

    const isEditable = editable && !disabled;

    const selectedDate = parseDateValue(currentValue, mode);
    const hasValue = Boolean(currentValue) && selectedDate !== null;

    const displayValue =
        hasValue && selectedDate
            ? selectedDate.toLocaleString("es-MX", {
                  ...formatOptions,
                  ...(mode === "date" && { timeStyle: undefined }),
                  ...(mode === "time" && { dateStyle: undefined }),
              })
            : "";

    const openPicker = () => {
        if (!isEditable) return;

        const initialDate = selectedDate ?? new Date();

        setTempDate(initialDate);

        if (Platform.OS === "android" && mode === "datetime") {
            setAndroidMode("date");
        } else {
            setAndroidMode(mode === "time" ? "time" : "date");
        }

        setVisible(true);
    };

    const emitDate = (date: Date) => {
        handleChange?.(formatDateValue(date, mode));
    };

    const handleDateChange = (event: DateTimePickerEvent, selected?: Date) => {
        if (event.type === "dismissed" || !selected) {
            setVisible(false);
            return;
        }

        if (Platform.OS === "android") {
            if (mode === "datetime" && androidMode === "date") {
                setTempDate(selected);
                setAndroidMode("time");
                return;
            }

            if (mode === "datetime") {
                const finalDate = new Date(tempDate || selected);

                finalDate.setHours(
                    selected.getHours(),
                    selected.getMinutes(),
                    0,
                    0
                );

                emitDate(finalDate);
            } else {
                emitDate(selected);
            }

            setVisible(false);
            return;
        }

        setTempDate(selected);
    };

    const confirmDate = () => {
        if (!tempDate) return;

        emitDate(tempDate);
        setVisible(false);
    };

    const handleWebChange = (event: { target: { value: string } }) => {
        const date = parseDateValue(
            mode === "datetime"
                ? event.target.value.replace("T", " ")
                : event.target.value,
            mode
        );

        if (!date) return;

        emitDate(date);
    };

    const clearDate = () => {
        handleChange?.("");
        setTempDate(null);
    };

    const styles = StyleSheet.create({
        wrapper: {
            width: "100%",
        },

        label: {
            marginBottom: 6,
            fontSize: theme.text.baseSize,
            color: theme.colors.text.text,
        },

        required: {
            color: theme.colors.error,
        },

        container: {
            minHeight: heights[height] ?? heights.md,
            borderWidth: theme.thicknesses.xs,
            borderColor: formError ? theme.colors.error : theme.colors.border,
            borderRadius: theme.radius[radius] ?? theme.radius.md,
            backgroundColor: bgColor ?? theme.colors.surface,
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 16,
            opacity: isEditable ? 1 : 0.6,
        },

        nativeValueContainer: {
            flex: 1,
            height: heights[height] ?? heights.md,
            justifyContent: "center",
        },

        value: {
            color: theme.colors.text.text,
            fontSize: theme.text.baseSize,
            includeFontPadding: false,
            textAlignVertical: "center",
        },

        clearButton: {
            width: 32,
            height: 32,
            marginLeft: 8,
            alignItems: "center",
            justifyContent: "center",
        },

        leftIcon: {
            marginRight: 14,
        },

        placeholder: {
            color: "#9AA9BA",
        },

        error: {
            marginTop: 6,
            marginLeft: 4,
            fontSize: theme.text.smallSize,
            color: theme.colors.error,
        },
    });

    const webInputStyle = {
        flex: 1,
        width: "100%",
        minWidth: 0,
        height: heights[height] ?? heights.md,
        border: "none",
        outline: "none",
        backgroundColor: "transparent",
        color: theme.colors.text.text,
        fontSize: theme.text.baseSize,
        fontFamily: theme.text.fonts.regular,
        padding: 0,
        opacity: isEditable ? 1 : 0.6,
    };

    return (
        <View style={[styles.wrapper, style]}>
            {label ? (
                <Text style={styles.label}>
                    {label}
                    {required && <Text style={styles.required}> *</Text>}
                </Text>
            ) : null}

            <View style={styles.container}>
                {IconLeft && (
                    <IconLeft
                        size={24}
                        color={iconColor || theme.colors.primary}
                        style={styles.leftIcon}
                    />
                )}

                {Platform.OS === "web" ? (
                    React.createElement("input", {
                        type:
                            mode === "date"
                                ? "date"
                                : mode === "time"
                                  ? "time"
                                  : "datetime-local",
                        value: formatWebValue(selectedDate, mode),
                        min: minimumDate
                            ? formatWebValue(toDate(minimumDate, mode), mode)
                            : undefined,
                        max: maximumDate
                            ? formatWebValue(toDate(maximumDate, mode), mode)
                            : undefined,
                        disabled: !isEditable,
                        required,
                        onChange: handleWebChange,
                        style: webInputStyle,
                    })
                ) : (
                    <Pressable
                        onPress={openPicker}
                        disabled={!isEditable}
                        style={styles.nativeValueContainer}
                    >
                        <Text
                            style={[
                                styles.value,
                                !displayValue && styles.placeholder,
                            ]}
                            numberOfLines={1}
                        >
                            {displayValue || placeholder}
                        </Text>
                    </Pressable>
                )}

                {hasValue && isEditable && (
                    <Pressable
                        onPress={clearDate}
                        style={styles.clearButton}
                        hitSlop={8}
                    >
                        <X size={18} color={theme.colors.text.secondary} />
                    </Pressable>
                )}
            </View>

            {formError && <Text style={styles.error}>{formError}</Text>}

            {visible && Platform.OS !== "web" && (
                <>
                    <DateTimePicker
                        value={tempDate || new Date()}
                        mode={
                            Platform.OS === "android"
                                ? androidMode
                                : mode === "time"
                                  ? "time"
                                  : mode === "date"
                                    ? "date"
                                    : "datetime"
                        }
                        display={Platform.OS === "ios" ? "spinner" : "default"}
                        minimumDate={minimumDate}
                        maximumDate={maximumDate}
                        onChange={handleDateChange}
                    />

                    {Platform.OS === "ios" && (
                        <Pressable onPress={confirmDate}>
                            <Text
                                style={{
                                    color: theme.colors.primary,
                                    textAlign: "right",
                                    padding: 12,
                                }}
                            >
                                Confirmar
                            </Text>
                        </Pressable>
                    )}
                </>
            )}
        </View>
    );
}
