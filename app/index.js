import Modal from "components/modal/Modal";
import Subtitle from "components/Text/Subtitle";
import Text from "components/Text/Text";
import Title from "components/Text/Title";
import Button from "components/ui/Button";
import NotebookController from "controllers/notebook.controller";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { notebookRepository } from "repositories/notebook.repository";
import NotificationService from "services/notifications/notificationService";
const { useTheme } = require("theme/useTheme");

export default function HomeScreen() {
    const { theme } = useTheme();

    const [modal, setModal] = useState(false);

    useEffect(() => {
        router.replace("/notebooks");
    }, []);

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            padding: 24,
        },
    });

    const notification = async () => {
        const n = await NotificationService.createOnceNotification({
            title: "Llamar al cliente",
            body: "Confirmar entrega del pedido",
            time: "11:44:00",
        });
    }

    const create = async () => {
        NotebookController.create("Lorem", "#FF0000", "Icon");
    }

    const findAll = async () => {
        console.log(await NotebookController.findAll());
    }

    return (
        <View style={styles.container}>
            <Title
            >Holap</Title>

            <Subtitle>Wwebi wabo</Subtitle>

            <Text style={styles.title}>
                Inicio
            </Text>

            <Text>
                Bienvenido a mi aplicación.
            </Text>
            <Text
                variant="secondary"
            >
                Bienvenido a mi aplicación.
            </Text>

            <Button onPress={create}>create</Button>
            <Button onPress={findAll}>findAll</Button>

            <Modal
                isOpen={modal}
                setIsOpen={setModal}
                onClose={() => console.log("Holap")}
                closeOnBackdropPress
            >
                <View>
                    <Text>Hola</Text>
                </View>
            </Modal>
        </View>
    );
}

