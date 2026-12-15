import React, { useEffect, useRef, useState } from 'react';
import { View, useWindowDimensions, StyleSheet, ScrollView } from 'react-native';

import CollapsibleSection from 'components/layout/CollapsibleSection';
import DateTimeInput from 'components/form/DateTimeInput';
import AppContainer from 'components/layout/AppContainer';
import ModalConfirm from 'components/modal/ModalConfirm';
import ColorPicker from 'components/form/ColorPicker';
import IconPicker from 'components/form/IconPicker';
import TaskItem from 'fragments/task/TaskItem';
import useForm from 'components/form/useForm';
import Modal from 'components/modal/Modal';
import Input from 'components/form/Input';
import Title from 'components/Text/Title';
import Button from 'components/ui/Button';
import Text from 'components/Text/Text';
import Form from 'components/form/Form';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isLightColor } from 'services/color';
import { isEmpty } from 'services/utilities';
import { useTheme } from 'theme/useTheme';

import { TaskGroupController } from 'controllers/taskGroup.controller';
import { TaskController } from 'controllers/task.controller';
import * as Haptics from 'expo-haptics';

import { Boxes, CircleFadingPlus, Clock, PackagePlus, Pencil, SquareText } from 'lucide-react-native';
import PreferencesStorage from 'storage/PreferencesStorage';
import { useLocalSearchParams } from 'expo-router';

const TaskScreen = () => {
    const { width, height } = useWindowDimensions();
    const { id_group } = useLocalSearchParams();
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();

    const scrollRef = useRef(null);
    const taskGroupRef = useRef(null);

    const isMobile = width < 768;

    const [taskGroups, setTaskGroups] = useState([]);
    const [selectedTaskGroup, setSelectedTaskGroup] = useState(null);
    const [newGroupModalOpened, setNewGroupModalOpened] = useState(false);
    const [editGroupModalOpened, setEditGroupModalOpened] = useState(false);
    const [newTaskModalOpened, setNewTaskModalOpened] = useState(false);

    const getTasks = async () => {
        setSelectedTaskGroup(null);
        setEditGroupModalOpened(false);
        setNewTaskModalOpened(false);
        setNewGroupModalOpened(false);

        const result = await TaskGroupController.findAll();
        const data = result.map((t) => {
            return {
                ...t,
                tasks: JSON.parse(t.tasks)
            }
        });
        setTaskGroups(data);
    }

    const scrollToElement = () => {
        taskGroupRef.current?.measureLayout(
            scrollRef.current,
            (x, y) => {
                scrollRef.current?.scrollTo({
                    y,
                    animated: true,
                });
            },
            () => console.log("No se pudo encontrar el elemento")
        );
    };

    useEffect(() => {
        getTasks();
    }, []);

    useEffect(() => {
        scrollToElement();
    }, [scrollRef, taskGroupRef])

    const styles = StyleSheet.create({
        listContainer: {
            flexDirection: "column",
            gap: 5
        },
        auxText: {
            width: "100%",
            textAlign: "start",
            fontFamily: theme.text.fonts.regular,
            paddingBottom: theme.spacing.md,
            gap: 5,
        },

        noContentText: {
            marginTop: height * 0.25,
            textAlign: "center",
            paddingHorizontal: theme.spacing.md
        },


        floatingButton: {
            position: "absolute",
            zIndex: 20,
            bottom: theme.spacing.md,
            right: theme.spacing.sm,
            width: 50,
            height: 50
        },

        footer: {
            width: isMobile ? "100%" : "60%",
            flexDirection: "row",
            gap: theme.spacing.sm
        }
    });

    return (
        <View style={{ flex: 1 }}>
            <ScrollView
                ref={scrollRef}
                style={{ flex: 1 }}
                showsVerticalScrollIndicator={false}
            >
                <AppContainer>
                    <Title
                        style={{ marginBottom: theme.spacing.md }}
                    >Tareas</Title>

                    <View style={styles.listContainer}>

                        {
                            taskGroups.map((group) => (
                                <CollapsibleSection
                                    ref={group.id_task_group == id_group ? taskGroupRef : undefined}
                                    key={"task-group-" + group.id_task_group}
                                    title={group.name}
                                    icon={group.icon}
                                    color={group.color}
                                    defaultExpanded={!id_group ? true : group.id_task_group == id_group}
                                    colorBackground

                                    numOfElements={group.tasks?.length || "0"}
                                    noElementsText="En este momento no tareas."
                                >
                                    {
                                        group.tasks.map((task) => (
                                            <TaskItem
                                                color={group.color}
                                                task={task}
                                                key={"c-task-" + task.id_task}

                                                onSuccess={getTasks}
                                            />
                                        ))
                                    }
                                    {
                                        !group.tasks?.length ? (
                                            <Text style={styles.auxText}>
                                                En este momento no tareas.
                                            </Text>
                                        ) : null
                                    }

                                    <View
                                        style={styles.footer}
                                    >
                                        <TaskGroupButon
                                            icon={CircleFadingPlus}

                                            taskGroup={group}
                                            onPress={() => {
                                                setSelectedTaskGroup(group);
                                                setNewTaskModalOpened(true);
                                            }}
                                        >Nueva tarea</TaskGroupButon>

                                        <TaskGroupButon
                                            icon={Pencil}
                                            taskGroup={group}
                                            onPress={() => {
                                                setSelectedTaskGroup(group);
                                                setEditGroupModalOpened(true);
                                            }}
                                        >
                                            Editar grupo
                                        </TaskGroupButon>
                                    </View>

                                </CollapsibleSection>
                            ))
                        }

                        {taskGroups.length === 0 && (
                            <Text style={styles.noContentText}>
                                En este momento no tienes ningúna tarea,
                                primero crea un grupo en el boton de
                                <PackagePlus
                                    size={theme.text.baseSize + 2}
                                    style={{ marginLeft: 5 }}
                                />
                                .
                            </Text>
                        )}
                    </View>

                </AppContainer>
            </ScrollView>
            <Button
                style={styles.floatingButton}
                icon={PackagePlus}
                iconSize={25}
                radius="full"
                onPress={() => setNewGroupModalOpened(true)}
            />

            <NewTaskGroupForm
                modalOpened={newGroupModalOpened}
                setModalOpened={setNewGroupModalOpened}
                onSuccess={getTasks}
            />
            <EditTaskGroupForm
                taskGroup={selectedTaskGroup}
                modalOpened={selectedTaskGroup !== null && editGroupModalOpened}
                onClose={() => {
                    setEditGroupModalOpened(false);
                    setSelectedTaskGroup(null);
                }}
                onSuccess={getTasks}
            />
            <NewTaskForm
                idGroup={selectedTaskGroup?.id_task_group}
                modalOpened={newTaskModalOpened}
                setModalOpened={setNewTaskModalOpened}
                onClose={() => setSelectedTaskGroup(null)}
                onSuccess={getTasks}
            />
        </View>
    );
};

const NewTaskGroupForm = ({ modalOpened, setModalOpened, onSuccess }) => {
    const { theme } = useTheme();

    const handleSubmit = async (values) => {
        const { name, icon, color } = values;

        try {
            // const result = await TaskGroupRepository.createTaskGroup(name, color, icon);
            const result = await TaskGroupController.create(name, color, icon);

            setModalOpened(false);
            onSuccess();
            form.reset();
        } catch (err) {
            console.error(err);
            alert("Ocurrio un error", err);
        }
    }

    const form = useForm({
        initialValues: {
            name: "",
            icon: null,
            color: theme.colors.primary
        },
        onSubmit: handleSubmit,
    });

    const styles = StyleSheet.create({
        form: {
            width: "100%",
            paddingHorizontal: theme.spacing.md
        },

        input: {
            marginBottom: theme.spacing.sm
        }
    });

    return (
        <Modal
            isOpen={modalOpened}
            setIsOpen={setModalOpened}
            title="Crear grupo de tareas"
            onClose={form.reset}
        >
            <Form
                form={form}
                style={styles.form}
            >
                <Input
                    label="Nombre del grupo"
                    name="name"
                    placeholder="Ingresa el nombre del grupo"
                    requiredMessage="Debes ingresar un nombre."
                    required
                    iconLeft={Boxes}

                    style={styles.input}
                />

                <IconPicker
                    label="Icono"
                    name="icon"

                    style={styles.input}
                />

                <ColorPicker
                    name="color"
                    label="Color"

                    style={styles.input}
                />

                <Button
                    style={{ marginTop: theme.spacing.lg }}
                    onPress={form.submit}
                >Crear</Button>
            </Form>

        </Modal>
    )
}


const EditTaskGroupForm = ({
    taskGroup,
    modalOpened,
    onSuccess,
    onClose
}) => {
    const { theme } = useTheme();
    const [confirm, setConfirm] = useState(false);

    const handleDelete = async () => {
        try {
            // await TaskGroupRepository.deleteTaskGroup(
            //     taskGroup.id_task_group
            // );
            await TaskGroupController.delete(taskGroup.id_task_group);

            setConfirm(false);
            onClose();
            onSuccess();

        } catch (err) {
            console.error(err);
            alert("Ocurrió un error al eliminar el grupo.");
        }
    };

    const handleSubmit = async (values) => {
        const { name, icon, color } = values;

        try {
            // await TaskGroupRepository.updateTaskGroup(
            //     taskGroup.id_task_group,
            //     name,
            //     color,
            //     icon
            // );
            await TaskGroupController.update(taskGroup.id_task_group, name, color, icon);

            onClose();
            onSuccess();

        } catch (err) {
            console.error(err);
            alert("Ocurrió un error al actualizar el grupo.");
        }
    };

    const form = useForm({
        initialValues: {
            name: taskGroup?.name ?? "",
            icon: taskGroup?.icon ?? null,
            color: taskGroup?.color ?? theme.colors.primary
        },
        onSubmit: handleSubmit,
    });

    // Reinicializar el formulario cuando se selecciona
    // otro grupo.
    React.useEffect(() => {
        if (taskGroup && modalOpened) {
            form.setValues({
                name: taskGroup.name ?? "",
                icon: taskGroup.icon ?? null,
                color: taskGroup.color ?? theme.colors.primary
            });
        }
    }, [taskGroup?.id_task_group, modalOpened]);

    if (!taskGroup) return null;

    const styles = StyleSheet.create({
        form: {
            width: "100%",
            paddingHorizontal: theme.spacing.md
        },

        input: {
            marginBottom: theme.spacing.sm
        }
    });

    return (
        <Modal
            isOpen={modalOpened}
            onClose={() => {
                setConfirm(false);
                form.reset();
                onClose();
            }}
            title="Editar grupo de tareas"
        >
            <Form
                form={form}
                style={styles.form}
            >
                <Input
                    label="Nombre del grupo"
                    name="name"
                    placeholder="Ingresa el nombre del grupo"
                    requiredMessage="Debes ingresar un nombre."
                    required
                    iconLeft={Boxes}
                    style={styles.input}
                />

                <IconPicker
                    label="Icono"
                    name="icon"
                    style={styles.input}
                />

                <ColorPicker
                    name="color"
                    label="Color"
                    style={styles.input}
                />

                <Button
                    style={{ marginTop: theme.spacing.lg }}
                    onPress={form.submit}
                >
                    Guardar cambios
                </Button>

                <Button
                    variant="secondary"
                    style={{ marginTop: theme.spacing.sm }}
                    onPress={() => {
                        Haptics.notificationAsync(
                            Haptics.NotificationFeedbackType.Warning
                        )
                        setConfirm(true);
                    }}
                >
                    Eliminar grupo
                </Button>
            </Form>

            <ModalConfirm
                title="¿Eliminar grupo?"
                content={`Estás a punto de eliminar el grupo "${taskGroup.name}". Esta acción puede eliminar también sus tareas. ¿Deseas continuar?`}
                isOpen={confirm}
                setIsOpen={setConfirm}
                onConfirm={handleDelete}
            />
        </Modal>
    );
};

const NewTaskForm = ({ idGroup, modalOpened, setModalOpened, onSuccess, onClose }) => {
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();

    const isMobile = width < 768;

    const [preferences, setPreferences] = useState({});
    useEffect(() => {
        const getReferences = async () => {
            const config = PreferencesStorage.getConfig();

            setPreferences(config.tasks);
        }

        getReferences();
    }, [idGroup]);

    const handleSubmit = async (values) => {
        const { content, due_date } = values;

        try {
            // const result = await TaskRepository.createTask(idGroup, content, due_date);
            const result = await TaskController.create(idGroup, content, due_date);

            onClose();
            onSuccess();
            form.reset();
        } catch (err) {
            console.error(err);
            alert("Ocurrio un error", err);
        }
    }

    const form = useForm({
        initialValues: {
            content: "",
            due_date: null
        },
        onSubmit: handleSubmit,
    });

    const [showError, setShowError] = useState(false);
    useEffect(() => {
        const doNeedShowError = () => {
            const dueDate = form?.values?.due_date;
            if (isEmpty(dueDate)) return setShowError(false);

            const notifyBefore = preferences.notifyBefore || 0;
            const now = new Date();

            const date = new Date(dueDate);
            date.setMinutes(date.getMinutes() - notifyBefore);

            setShowError(date <= now);
        }

        doNeedShowError();

    }, [form?.values?.due_date]);

    const handleClose = () => {
        form.reset();
        onClose();
    }

    const getAuxText = () => {
        if (!preferences?.notifyBefore) return "Se enviará una notificación a la hora seleccionada. Puedes modificar este margen en Preferencias.";
        return `Se enviará una notificación ${preferences?.notifyBefore} minutos antes de la hora seleccionada. Puedes modificar este margen en Preferencias.`;
    }

    const styles = StyleSheet.create({
        form: {
            width: "100%",
            paddingHorizontal: theme.spacing.md
        },

        input: {
            marginBottom: theme.spacing.sm
        },


        auxText: {
            width: "100%",
            textAlign: "start",
            fontSize: isMobile ? theme.text.smallSize : 14,
            color: theme.colors.text.secondary,
            fontFamily: theme.text.fonts.regular,
        },

        warning: {
            width: "100%",
            textAlign: "start",
            color: theme.colors.error,
            fontFamily: theme.text.fonts.semibold,
        }
    });

    return (
        <Modal
            isOpen={(!isEmpty(idGroup)) && (modalOpened)}
            title="Crear nueva tarea"
            setIsOpen={setModalOpened}
            onClose={handleClose}
        >
            <Form
                form={form}
                style={styles.form}
            >
                <Input
                    label="Tarea"
                    name="content"
                    placeholder="Ingresa la tarea a realizar"
                    requiredMessage="Debes ingresar la tarea."
                    required
                    iconLeft={SquareText}
                    multiline

                    style={styles.input}
                />

                <DateTimeInput
                    label="Fecha de vencimiento (opcional)"
                    name="due_date"
                    placeholder="Selecciona cuándo vence"
                    iconLeft={Clock}
                    mode="datetime"

                    style={styles.input}
                />

                <Text variant="secondary" style={styles.auxText}>{getAuxText()}</Text>

                {
                    showError && <Text style={styles.warning}>Atención, el tiempo de anticipación seleccionado ya transcurrió. No se enviará una notificación para esta tarea.</Text>
                }

                <Button
                    style={{ marginTop: theme.spacing.lg }}
                    onPress={form.submit}
                >Crear</Button>
            </Form>

        </Modal>
    )
}

const TaskGroupButon = ({ taskGroup, icon, onPress, children, variant }) => {
    const { width, height } = useWindowDimensions();
    const { id_task_group } = taskGroup;
    const { theme } = useTheme();

    const isMobile = width < 768;

    const color = taskGroup.color ?? theme.colors.primary;
    const textColor = isLightColor(color) ? "black" : "white";

    return (
        <Button
            style={{
                flex: 1
            }}
            contentColor={textColor}
            backgroundColor={color}

            iconLeft={icon}

            onPress={onPress}
            variant={variant}
        >{children}</Button>
    )
}

export default TaskScreen;