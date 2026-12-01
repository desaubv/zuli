import DateTimeInput from 'components/form/DateTimeInput';
import Form from 'components/form/Form';
import Input from 'components/form/Input';
import useForm from 'components/form/useForm';
import AppContainer from 'components/layout/AppContainer';
import CollapsibleSection from 'components/layout/CollapsibleSection';
import Modal from 'components/modal/Modal';
import Title from 'components/Text/Title';
import Button from 'components/ui/Button';
import TaskRepository from 'database/repositories/task';
import TaskItem from 'fragments/task/TaskItem';
import {  CircleFadingPlus, Clock, SquareText } from 'lucide-react-native';
import React, { useState } from 'react';
import { View, useWindowDimensions, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from 'theme/useTheme';

const TaskScreen = () => {
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();

    const [tasks, setTasks] = useState([]);
    const [pendingTasks, setPendingTasks] = useState([]);
    const [completedTasks, setCompletedTasks] = useState([]);
    const [newModalOpened, setNewModalOpened] = useState(false);

    const getTasks = async () => {
        const pending = await TaskRepository.getPendingTasks();
        const completed = await TaskRepository.getCompletedTasks();

        setPendingTasks(pending);
        setCompletedTasks(completed);

        console.log(completed,pending);
        setTasks([...completed, ...pending]);
    }

    useState(() => {
        getTasks();
    }, []);

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            padding: 24,
        },

        listContainer: {
            flexDirection: "column",
            gap: 5
        },

        auxText: {
            marginTop: height * 0.25,
            textAlign: "center",
            paddingHorizontal: theme.spacing.md,
            fontFamily: theme.text.fonts.regular
        },


        floatingButton: {
            position: "absolute",
            zIndex: 20,
            bottom: theme.spacing.md,
            right: theme.spacing.sm,
            width: 50,
            height: 50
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
                        <CollapsibleSection
                            title="Pendientes"
                            icon="Hourglass"
                            numOfElements={pendingTasks.length}
                            noElementsText="En este momento no tienes ningúna tarea pendiente."
                        >
                            {
                                pendingTasks.map((task, index) =>
                                    <TaskItem
                                        task={task}
                                        key={"p-task-" + task.id_task}

                                        onSuccess={getTasks}
                                    />
                                )
                            }
                        </CollapsibleSection>

                        <CollapsibleSection
                            title="Completadas"
                            icon="Check"

                            numOfElements={completedTasks.length}
                            noElementsText="En este momento no tienes ningúna tarea completada."
                        >
                            {
                                completedTasks.map((task, index) =>
                                    <TaskItem
                                        task={task}
                                        key={"c-task-" + task.id_task}

                                        onSuccess={getTasks}
                                    />
                                )
                            }
                        </CollapsibleSection>
                    </View>


                </AppContainer>
            </ScrollView>
            <Button
                style={styles.floatingButton}
                icon={CircleFadingPlus}
                iconSize={25}
                radius="full"
                onPress={() => setNewModalOpened(true)}
            />

            <NewTaskForm
                modalOpened={newModalOpened}
                setModalOpened={setNewModalOpened}
                onSuccess={getTasks}
            />
        </View>
    );
};

const NewTaskForm = ({ modalOpened, setModalOpened, onSuccess }) => {
    const { theme } = useTheme();

    const handleSubmit = async (values) => {
        const { content, due_date } = values;

        try {
            // const result = await NotebookRepository.insertNotebook(title, color, icon);
            console.log(content, due_date);
            const result = await TaskRepository.createTask(content, due_date);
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
            content: "",
            due_date: null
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
            title="Crear nueva tarea"
            onClose={form.reset}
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



export default TaskScreen;