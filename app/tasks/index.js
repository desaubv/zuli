import ColorPicker from 'components/form/ColorPicker';
import DateTimeInput from 'components/form/DateTimeInput';
import Form from 'components/form/Form';
import IconPicker from 'components/form/IconPicker';
import Input from 'components/form/Input';
import useForm from 'components/form/useForm';
import AppContainer from 'components/layout/AppContainer';
import CollapsibleSection from 'components/layout/CollapsibleSection';
import Modal from 'components/modal/Modal';
import Text from 'components/Text/Text';
import Title from 'components/Text/Title';
import Button from 'components/ui/Button';
import TaskRepository from 'database/repositories/task';
import TaskGroupRepository from 'database/repositories/task_group';
import TaskItem from 'fragments/task/TaskItem';
import { Boxes, CircleFadingPlus, Clock, PackagePlus, Pencil, SquareText } from 'lucide-react-native';
import React, { useState } from 'react';
import { View, useWindowDimensions, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isLightColor } from 'services/color';
import { useTheme } from 'theme/useTheme';

const TaskScreen = () => {
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();

    const isMobile = width < 768;

    const [taskGroups, setTaskGroups] = useState([]);
    const [selectedTaskGroup, setSelectedTaskGroup] = useState(null);
    const [newGroupModalOpened, setNewGroupModalOpened] = useState(false);
    const [editGroupModalOpened, setEditGroupModalOpened] = useState(false);

    const getTasks = async () => {
        setSelectedTaskGroup(null);
        const result = await TaskGroupRepository.getTaskGroups();
        const data = result.map((t) => {
            return {
                ...t,
                tasks: JSON.parse(t.tasks)
            }
        });

        setTaskGroups(data);
    }

    useState(() => {
        getTasks();
    }, []);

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
                                    key={"task-group-" + group.id_task_group}
                                    title={group.name}
                                    icon={group.icon}
                                    color={group.color}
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
                                            onPress={() => setSelectedTaskGroup(group.id_task_group)}
                                        >Nueva tarea</TaskGroupButon>

                                        <TaskGroupButon
                                            icon={Pencil}
                                            taskGroup={group}
                                            onPress={() => setSelectedTaskGroup(group.id_task_group)}
                                        >Editar grupo</TaskGroupButon>
                                    </View>

                                </CollapsibleSection>
                            ))
                        }

                        {taskGroups.length === 0 && (
                            <Text style={styles.auxText}>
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
            <NewTaskForm
                idGroup={selectedTaskGroup}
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
            console.log(name, icon, color);
            const result = await TaskGroupRepository.createTaskGroup(name, color, icon);
            console.log(result);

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

                {/* <DateTimeInput
                    label="Fecha de vencimiento (opcional)"
                    name="due_date"
                    placeholder="Selecciona cuándo vence"
                    iconLeft={Clock}
                    mode="datetime"

                    style={styles.input}
                /> */}

                <Button
                    style={{ marginTop: theme.spacing.lg }}
                    onPress={form.submit}
                >Crear</Button>
            </Form>

        </Modal>
    )
}

const NewTaskForm = ({ idGroup, onSuccess, onClose }) => {
    const { theme } = useTheme();

    const handleSubmit = async (values) => {
        const { content, due_date } = values;

        try {
            console.log(idGroup, content, due_date);
            const result = await TaskRepository.createTask(idGroup, content, due_date);
            console.log(result);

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

    const handleClose = () => {
        form.reset();
        onClose();
    }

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
            isOpen={idGroup !== null}
            title={"Crear nueva tarea " + idGroup}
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