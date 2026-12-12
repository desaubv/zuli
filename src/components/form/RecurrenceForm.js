
import React, { useMemo, useState } from "react";
import {
    View,
    Pressable,
    StyleSheet,
} from "react-native";

import { Plus, X, Clock, Calendar, Repeat2, CalendarSync, Rabbit, OctagonMinus } from "lucide-react-native";

import { useTheme } from "theme/useTheme";
import Text from "components/Text/Text";

import Input from "./Input";
import Select from "./Select";
import Checkbox from "./Checkbox";
import DateTimeInput from "./DateTimeInput";
import {
    getNow,
    isValidTimestamp,
    timestampToDate,
    formatDate,
} from "services/datetime";

const WEEKDAYS = [
    { label: "Lunes", value: 0 },
    { label: "Martes", value: 1 },
    { label: "Miércoles", value: 2 },
    { label: "Jueves", value: 3 },
    { label: "Viernes", value: 4 },
    { label: "Sábado", value: 5 },
    { label: "Domingo", value: 6 },
];

const RECURRENCE_TYPES = [
    { label: "Una sola vez", value: "once" },
    { label: "Diariamente", value: "daily" },
    { label: "Semanalmente", value: "weekly" },
    { label: "Mensualmente", value: "monthly" },
    { label: "Anualmente", value: "yearly" },
];


const getToday = () => {
    const date = getNow();

    return formatDate(date, "YYYY-MM-DD");
};

const isValidDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
    );
};


const isValidTime = (value) =>
    /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export default function RecurrenceForm({
    initialValue,
    onSubmit,
    submitLabel = "Guardar recurrencia",
}) {
    const { theme } = useTheme();

    const initial = initialValue ?? {};

    const [type, setType] = useState(
        initial.type ?? "once"
    );

    const [startDate, setStartDate] = useState(
        initial.start_date ?? getToday()
    );

    const [endDate, setEndDate] = useState(
        initial.end_date ?? ""
    );

    const [every, setEvery] = useState(
        String(initial.every ?? 1)
    );

    const [jump, setJump] = useState(
        String(initial.jump ?? 0)
    );

    const [stopAt, setStopAt] = useState(
        initial.stop_at != null
            ? String(initial.stop_at)
            : ""
    );

    const [selectedDays, setSelectedDays] = useState(() => {
        if (initial.type === "weekly" && initial.value) {
            return initial.value
                .split(",")
                .map(Number);
        }

        return [];
    });

    const [monthlyDays, setMonthlyDays] = useState(
        initial.type === "monthly"
            ? initial.value ?? ""
            : ""
    );

    const [times, setTimes] = useState(
        initial.times?.length
            ? initial.times
            : [null]
    );

    const [errors, setErrors] = useState({});

    const isOnce = type === "once";
    const isWeekly = type === "weekly";
    const isMonthly = type === "monthly";

    const styles = useMemo(() => StyleSheet.create({
        container: {
            width: "100%",
            gap: 20,
        },

        section: {
            gap: 12,
        },

        sectionTitle: {
            color: theme.colors.text.text,
            fontSize: theme.text.baseSize,
            fontFamily: theme.text.fonts.semibold,
        },

        description: {
            color: theme.colors.text.secondary,
            fontSize: theme.text.smallSize,
            lineHeight: 20,
        },

        row: {
            flexDirection: "row",
            gap: 12,
            alignItems: "flex-start",
        },

        half: {
            flex: 1,
            minWidth: 0,
        },

        daysContainer: {
            gap: 2,
        },

        timeRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
        },

        timeInput: {
            flex: 1,
        },

        iconButton: {
            width: 44,
            height: 44,
            borderRadius: theme.radius.md,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: theme.thicknesses.xs,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surface,
        },

        addTime: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            paddingVertical: 12,
            borderRadius: theme.radius.md,
            borderWidth: 1,
            borderStyle: "dashed",
            borderColor: theme.colors.border,
        },

        addTimeText: {
            color: theme.colors.primary,
            fontSize: theme.text.baseSize,
        },

        error: {
            color: theme.colors.error,
            fontSize: theme.text.smallSize,
        },

        submit: {
            minHeight: 52,
            borderRadius: theme.radius.md,
            backgroundColor: theme.colors.primary,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 16,
        },

        submitText: {
            color: "#FFFFFF",
            fontSize: theme.text.baseSize,
            fontFamily: theme.text.fonts.semibold,
        },

        separator: {
            height: StyleSheet.hairlineWidth,
            backgroundColor: theme.colors.border,
        },
    }), [theme]);

    const updateDay = (day) => {
        setSelectedDays((previous) =>
            previous.includes(day)
                ? previous.filter((item) => item !== day)
                : [...previous, day].sort((a, b) => a - b)
        );
    };

    const addTime = () => {
        setTimes((previous) => [...previous, null]);
    };

    const updateTime = (index, value) => {
        setTimes((previous) =>
            previous.map((time, i) =>
                i === index ? value : time
            )
        );
    };

    const removeTime = (index) => {
        setTimes((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    const validate = () => {
        const nextErrors = {};

        if (!isValidTimestamp(startDate)) {
            nextErrors.startDate =
                "Introduce una fecha inicial válida.";
        }

        if (endDate) {
            if (!isValidTimestamp(endDate)) {
                nextErrors.endDate =
                    "Introduce una fecha final válida.";
            } else if (
                isValidTimestamp(startDate)
            ) {
                const sDate = timestampToDate(startDate, true);
                const eDate = timestampToDate(endDate, true);

                if (sDate >= eDate) {
                    nextErrors.endDate =
                        "La fecha final no puede ser anterior a la inicial.";
                }
            }
        }

        if (!isOnce) {
            const parsedEvery = Number(every);
            const parsedJump = Number(jump);

            if (
                !Number.isInteger(parsedEvery) ||
                parsedEvery < 1
            ) {
                nextErrors.every =
                    "El intervalo debe ser al menos 1.";
            }

            if (
                !Number.isInteger(parsedJump) ||
                parsedJump < 0
            ) {
                nextErrors.jump =
                    "El salto no puede ser negativo.";
            }

            if (
                stopAt !== "" &&
                (!Number.isInteger(Number(stopAt)) ||
                    Number(stopAt) < 1)
            ) {
                nextErrors.stopAt =
                    "El límite debe ser un entero mayor que 0.";
            }
        }

        if (isWeekly && selectedDays.length === 0) {
            nextErrors.days =
                "Selecciona al menos un día de la semana.";
        }

        if (isMonthly && monthlyDays.trim()) {
            const days = monthlyDays
                .split(",")
                .map((item) => item.trim());

            const valid = days.every((day) => {
                const number = Number(day);

                return (
                    /^\d+$/.test(day) &&
                    number >= 1 &&
                    number <= 31
                );
            });

            if (!valid) {
                nextErrors.monthlyDays =
                    "Usa días del 1 al 31 separados por comas.";
            }
        }

        if (times.length === 0) {
            nextErrors.times =
                "Agrega al menos un horario.";
        } else if (!times.every(isValidTimestamp)) {
            nextErrors.times =
                "Todos los horarios deben tener formato HH:mm.";
        } else if (new Set(times).size !== times.length) {
            nextErrors.times =
                "No puedes repetir un mismo horario.";
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validate()) return;

        let value = null;

        if (isWeekly) {
            value = selectedDays.join(",");
        }

        if (isMonthly && monthlyDays.trim()) {
            value = monthlyDays
                .split(",")
                .map((item) => Number(item.trim()))
                .sort((a, b) => a - b)
                .filter((item, index, array) =>
                    array.indexOf(item) === index
                )
                .join(",");
        }

        const recurringDate = {
            type,
            every: isOnce ? 1 : Number(every),
            jump: isOnce ? 0 : Number(jump),
            start_date: timestampToDate(startDate, true),
            end_date: timestampToDate(endDate, true) || null,
            stop_at: isOnce || stopAt === ""
                ? null
                : Number(stopAt),
            value,
        };

        onSubmit?.({
            recurringDate,
            times: [...times].sort().map((time) => timestampToDate(time)),
        });
    };

    return (
        <View style={styles.container}>
            {/* Tipo de recurrencia */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                    Tipo de recurrencia
                </Text>

                <Select
                    iconLeft={CalendarSync}
                    value={type}
                    onValueChange={setType}
                    options={RECURRENCE_TYPES}
                    placeholder="Selecciona la recurrencia"
                />
            </View>

            {/* Fechas */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                    Periodo
                </Text>

                <DateTimeInput
                    iconLeft={Calendar}
                    label="Fecha inicial"
                    value={startDate}
                    mode="date"
                    required

                    onChange={(value) => setStartDate(value)}
                />

                {/* <Input
                    label="Fecha inicial"
                    value={startDate}
                    onChangeText={setStartDate}
                    placeholder="AAAA-MM-DD"
                    keyboardType="numbers-and-punctuation"
                    autoCapitalize="none"
                /> */}

                {errors.startDate && (
                    <Text style={styles.error}>
                        {errors.startDate}
                    </Text>
                )}

                <DateTimeInput
                    iconLeft={Calendar}
                    label="Fecha final"
                    value={endDate}
                    mode="date"

                    onChange={(value) => setEndDate(value)}
                />

                {/* <Input
                    label="Fecha final (opcional)"
                    value={endDate}
                    onChangeText={setEndDate}
                    placeholder="Sin fecha final"
                    keyboardType="numbers-and-punctuation"
                    autoCapitalize="none"
                /> */}

                {errors.endDate && (
                    <Text style={styles.error}>
                        {errors.endDate}
                    </Text>
                )}
            </View>

            {/* Intervalo y salto */}
            {!isOnce && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        Intervalo de repetición
                    </Text>

                    <Text style={styles.description}>
                        Define cuántas fechas candidatas se ejecutan
                        y cuántas se omiten después.
                    </Text>

                    <View style={styles.row}>
                        <View style={styles.half}>
                            <Input
                                label="Cada"
                                iconLeft={Repeat2}
                                value={every}
                                onChangeText={setEvery}
                                keyboardType="number-pad"
                                placeholder="1"
                            />
                            {errors.every && (
                                <Text style={styles.error}>
                                    {errors.every}
                                </Text>
                            )}
                        </View>

                        <View style={styles.half}>
                            <Input
                                label="Saltar"
                                iconLeft={Rabbit}
                                value={jump}
                                onChangeText={setJump}
                                keyboardType="number-pad"
                                placeholder="0"
                            />
                            {errors.jump && (
                                <Text style={styles.error}>
                                    {errors.jump}
                                </Text>
                            )}
                        </View>
                    </View>

                    <Text style={styles.description}>
                        Ejemplo: cada 2 y saltar 1 ejecuta dos fechas,
                        omite la siguiente y repite el ciclo.
                    </Text>
                </View>
            )}

            {/* Días de la semana */}
            {isWeekly && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        Días de la semana
                    </Text>

                    <Text style={styles.description}>
                        Selecciona los días en los que se repetirá.
                    </Text>

                    <View style={styles.daysContainer}>
                        {WEEKDAYS.map((day) => (
                            <Checkbox
                                key={day.value}
                                label={day.label}
                                value={selectedDays.includes(day.value)}
                                onValueChange={() =>
                                    updateDay(day.value)
                                }
                            />
                        ))}
                    </View>

                    {errors.days && (
                        <Text style={styles.error}>
                            {errors.days}
                        </Text>
                    )}
                </View>
            )}

            {/* Días del mes */}
            {isMonthly && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        Días del mes
                    </Text>

                    <Input
                        label="Días (opcional)"
                        value={monthlyDays}
                        onChangeText={setMonthlyDays}
                        placeholder="Ej. 1, 15, 30"
                        keyboardType="numbers-and-punctuation"
                        autoCapitalize="none"
                    />

                    <Text style={styles.description}>
                        Si lo dejas vacío, se utilizará el día de la
                        fecha inicial. Si un mes no tiene ese día,
                        se utilizará su último día.
                    </Text>

                    {errors.monthlyDays && (
                        <Text style={styles.error}>
                            {errors.monthlyDays}
                        </Text>
                    )}
                </View>
            )}

            {/* Anual */}
            {type === "yearly" && (
                <View style={styles.section}>
                    <Text style={styles.description}>
                        Se utilizarán el mes y el día de la fecha
                        inicial para repetir cada año. Si corresponde
                        al 29 de febrero, en años no bisiestos se
                        utilizará el 28 de febrero.
                    </Text>
                </View>
            )}

            {/* Horarios */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                    Horarios
                </Text>

                <Text style={styles.description}>
                    Cada horario genera una ejecución independiente
                    en cada fecha seleccionada.
                </Text>

                {times.map((time, index) => (
                    <View key={index} style={styles.timeRow}>
                        <View style={styles.timeInput}>
                            {/* <Input
                                value={time}
                                onChangeText={(value) =>
                                    updateTime(index, value)
                                }
                                placeholder="HH:mm"
                                keyboardType="numbers-and-punctuation"
                                iconLeft={Clock}
                            /> */}
                            <DateTimeInput
                                value={time}
                                onChange={(value) =>
                                    updateTime(index, value)
                                }
                                iconLeft={Clock}
                                mode="time"
                            />
                        </View>

                        <Pressable
                            onPress={() => removeTime(index)}
                            disabled={times.length === 1}
                            style={[
                                styles.iconButton,
                                times.length === 1 && {
                                    opacity: 0.35,
                                },
                            ]}
                            accessibilityLabel="Eliminar horario"
                        >
                            <X
                                size={20}
                                color={theme.colors.text.text}
                            />
                        </Pressable>
                    </View>
                ))}

                {errors.times && (
                    <Text style={styles.error}>
                        {errors.times}
                    </Text>
                )}

                <Pressable
                    onPress={addTime}
                    style={styles.addTime}
                >
                    <Plus
                        size={20}
                        color={theme.colors.primary}
                    />
                    <Text style={styles.addTimeText}>
                        Agregar horario
                    </Text>
                </Pressable>
            </View>

            {/* Límite de ejecuciones */}
            {!isOnce && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        Límite de ejecuciones
                    </Text>

                    <Input
                        label="Detener después de"
                        value={stopAt}
                        iconLeft={OctagonMinus}
                        onChangeText={setStopAt}
                        keyboardType="number-pad"
                        placeholder="Sin límite"
                    />

                    <Text style={styles.description}>
                        Cuenta cada ejecución individual, es decir,
                        cada combinación de fecha y horario.
                    </Text>

                    {errors.stopAt && (
                        <Text style={styles.error}>
                            {errors.stopAt}
                        </Text>
                    )}
                </View>
            )}

            <View style={styles.separator} />

            <Pressable
                onPress={handleSubmit}
                style={styles.submit}
            >
                <Text style={styles.submitText}>
                    {submitLabel}
                </Text>
            </Pressable>
        </View>
    );
}
