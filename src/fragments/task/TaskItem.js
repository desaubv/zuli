
import React, { useState } from "react";
import {
    TouchableOpacity,
    View,
    StyleSheet,
    useWindowDimensions
} from "react-native";

import { useTheme } from "theme/useTheme";
import { useRouter } from "expo-router";
import { Circle, CircleCheckBig } from "lucide-react-native";
import Text from "components/Text/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatDate } from "services/dates";
import TaskRepository from "database/repositories/task";

const TaskItem = ({
    task,
    color,
    iconSize = 20,
    onSuccess
}) => {
    const {
        id_task,
        content,
        done,
        due_date
    } = task;
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();
    const router = useRouter();

    const customColor = color ?? theme.colors.background;
    const isMobile = width < 768;
    const now = Date.now();

    const handlePress = async () => {
        const result = await TaskRepository.updateProgressTask(id_task, !done);
        onSuccess();
    };

    const styles = StyleSheet.create({
        button: {
            width: isMobile ? "100%" : "60%",
            paddingVertical: theme.spacing.lg,
            paddingHorizontal: theme.spacing.md,

            backgroundColor: theme.colors.background,

            flexDirection: "row",
            alignItems: "center",
            gap: theme.spacing.md,

            borderRadius: theme.radius.md,
            borderColor: customColor + "A5",
            borderWidth: 2,

            opacity: done ? 0.5 : 1,
        },

        circle: {
            height: "100%",
            justifyContent: "flex-start",
            alignItems: "center",

        },

        body: {
            flex: 1,
            justifyContent: "center",
        },

        title: {
            color: customColor,
            fontSize: theme.text.baseSize,
        },

        titleDone: {
            textDecorationLine: "line-through",
            textDecorationColor: customColor,
            textDecorationStyle: "solid",

            color: customColor + "8b",
            fontSize: theme.text.baseSize,

        },

        dueDate: {
            textAlign: "end",
            fontSize: theme.text.smallSize,
            width: "100%",
            color: now > task.due_date ? "red" : undefined,

            position: "absolute",
            // marginTop: theme.text.smallSize + theme.spacing.xl,
            bottom: -theme.text.smallSize * 1.4
        },
    });

    return (
        <TouchableOpacity
            onPress={handlePress}
            activeOpacity={0.7}
            style={styles.button}
        >
            <View style={styles.circle}>
                {
                    done ? (
                        <CircleCheckBig
                            size={iconSize}
                            strokeWidth={2.5}
                            color={customColor}
                        />
                    ) : (
                        <Circle
                            size={iconSize}
                            strokeWidth={2.5}
                            color={customColor}
                        />
                    )
                }
            </View>

            <View style={styles.body}>
                <Text style={done ? styles.titleDone : styles.title}>
                    {content}
                </Text>

                {due_date ? (
                    <Text variant="secondary" style={styles.dueDate}>
                        {formatDate(due_date)}
                    </Text>
                ) : null}
            </View>
        </TouchableOpacity>
    );
};

export default TaskItem;
