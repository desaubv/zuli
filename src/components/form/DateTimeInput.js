
import React, { useState } from "react";
import {
    View,
    Pressable,
    StyleSheet,
    Platform,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";
import { X } from "lucide-react-native";

import { useTheme } from "theme/useTheme";
import { useFormField } from "./FormContext";
import Text from "components/Text/Text";
import { fonts } from "expo-router/build/react-navigation/native/theming/fonts.js";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const pad = (value) => String(value).padStart(2, "0");

const formatWebDate = (date, mode = "datetime") => {
    if (!date || isNaN(date.getTime())) return "";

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

    return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const parseWebDate = (value, mode, previousDate) => {
    if (!value) return null;

    if (mode === "date") {
        const [year, month, day] = value.split("-").map(Number);
        const date = previousDate ? new Date(previousDate) : new Date();

        date.setFullYear(year, month - 1, day);
        return date;
    }

    if (mode === "time") {
        const [hours, minutes] = value.split(":").map(Number);
        const date = previousDate ? new Date(previousDate) : new Date();

        date.setHours(hours, minutes, 0, 0);
        return date;
    }

    // datetime-local se interpreta como hora local.
    return new Date(value);
};

// --------------------------------------------------
// Component
// --------------------------------------------------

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
    iconRight: IconRight,
    onIconRightPress,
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
}) {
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

    const currentValue = value ?? formValue ?? null;
    const handleChange = onChange ?? setFormValue;

    const [visible, setVisible] = useState(false);
    const [tempDate, setTempDate] = useState(null);
    const [androidMode, setAndroidMode] = useState("date");

    const heights = {
        sm: 35,
        md: 44,
        lg: 55,
    };

    const isEditable = editable && !disabled;

    const selectedDate = currentValue != null && currentValue !== ""
        ? new Date(Number(currentValue))
        : null;

    const isValidDate =
        selectedDate && !isNaN(selectedDate.getTime());

    const displayValue = isValidDate
        ? selectedDate.toLocaleString("es-MX", formatOptions)
        : "";

    const openPicker = () => {
        if (!isEditable) return;

        const initialDate = isValidDate
            ? selectedDate
            : new Date();

        setTempDate(initialDate);

        if (Platform.OS === "android" && mode === "datetime") {
            setAndroidMode("date");
        } else {
            setAndroidMode(mode);
        }

        setVisible(true);
    };

    const handleDateChange = (event, selected) => {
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

                handleChange(finalDate.getTime());
            } else {
                handleChange(selected.getTime());
            }

            setVisible(false);
            return;
        }

        setTempDate(selected);
    };

    const confirmDate = () => {
        if (!tempDate) return;

        handleChange(tempDate.getTime());
        setVisible(false);
    };

    const handleWebChange = (event) => {
        const date = parseWebDate(
            event.target.value,
            mode,
            selectedDate
        );

        if (!date || isNaN(date.getTime())) return;

        handleChange(date.getTime());
    };

    const clearDate = () => {
        handleChange("");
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
            borderColor: formError
                ? theme.colors.error
                : theme.colors.border,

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

        rightButton: {
            width: 40,
            height: 40,
            alignItems: "center",
            justifyContent: "center",
            marginLeft: 8,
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
                    {required && (
                        <Text style={styles.required}> *</Text>
                    )}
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
                        type: mode === "date"
                            ? "date"
                            : mode === "time"
                                ? "time"
                                : "datetime-local",

                        value: formatWebDate(
                            isValidDate ? selectedDate : null,
                            mode
                        ),

                        min: minimumDate
                            ? formatWebDate(new Date(minimumDate), mode)
                            : undefined,

                        max: maximumDate
                            ? formatWebDate(new Date(maximumDate), mode)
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

                {isValidDate && isEditable && (
                    <Pressable
                        onPress={clearDate}
                        style={styles.clearButton}
                        hitSlop={8}
                    >
                        <X
                            size={18}
                            color={theme.colors.text.secondary}
                        />
                    </Pressable>
                )}
            </View>

            {formError && (
                <Text style={styles.error}>
                    {formError}
                </Text>
            )}

            {visible && Platform.OS !== "web" && (
                <>
                    <DateTimePicker
                        value={tempDate || new Date()}
                        mode={
                            Platform.OS === "android"
                                ? androidMode
                                : mode
                        }
                        display={
                            Platform.OS === "ios"
                                ? "spinner"
                                : "default"
                        }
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
