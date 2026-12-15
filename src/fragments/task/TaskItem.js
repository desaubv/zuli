
import React, { useState, useEffect } from "react";
import {
    TouchableOpacity,
    View,
    StyleSheet,
    useWindowDimensions
} from "react-native";
import { useRouter } from "expo-router";

import ModalConfirm from "components/modal/ModalConfirm";
import Text from "components/Text/Text";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dateToRelativeString, toDate } from "services/datetime";
import { TaskController } from "controllers/task.controller";
import { useTheme } from "theme/useTheme";
import * as Haptics from 'expo-haptics';

import { Circle, CircleCheckBig } from "lucide-react-native";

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

    const [confirm, setConfirm] = useState(false);

    const customColor = color ?? theme.colors.background;
    const isMobile = width < 768;

    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        const interval = setInterval(() => {
            setNow(Date.now());
        }, 10000);

        return () => clearInterval(interval);
    }, []);

    const handleDelete = async () => {
        // const result = await TaskRepository.deleteTask(id_task);
        const result = await TaskController.delete(id_task);
        setConfirm(false);
        onSuccess();
    }

    const handlePress = async () => {
        // const result = await TaskRepository.updateProgressTask(id_task, !done);
        const result = await TaskController.updateProgress(id_task, !done);
        onSuccess();
    };

    const getDuedateTimestamp = () => {
        try {
            const timestamp = toDate(due_date).getTime();
            return timestamp;
        }catch(err) {
            return false;
        }
    }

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
            color: now > getDuedateTimestamp() && !done ? "red" : undefined,

            position: "absolute",
            // marginTop: theme.text.smallSize + theme.spacing.xl,
            bottom: -theme.text.smallSize * 1.4
        },
    });

    return (
        <>
            <TouchableOpacity
                onPress={handlePress}
                activeOpacity={0.7}
                style={styles.button}
                onLongPress={() => {
                    Haptics.notificationAsync(
                        Haptics.NotificationFeedbackType.Warning
                    );
                    setConfirm(true);
                }}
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
                            {dateToRelativeString(due_date)}
                        </Text>
                    ) : null}
                </View>
            </TouchableOpacity>
            <ModalConfirm
                title="¿Eliminar tarea?"
                content={`Estás a punto de eliminar la tarea. Esta acción es irreversible. ¿Deseas continuar?`}
                isOpen={confirm}
                setIsOpen={setConfirm}
                onConfirm={handleDelete}
            />
        </>


    );
};

export default TaskItem;
