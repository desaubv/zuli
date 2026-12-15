import { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { router } from "expo-router";

import Subtitle from "components/Text/Subtitle";
import Modal from "components/modal/Modal";
import Title from "components/Text/Title";
import Button from "components/ui/Button";
import Text from "components/Text/Text";

import NotificationService from "services/notifications/notificationService";
import NotebookController from "controllers/notebook.controller";
import PreferencesStorage from "storage/PreferencesStorage";

const { useTheme } = require("theme/useTheme");

export default function HomeScreen() {
    const { theme } = useTheme();

    const [modal, setModal] = useState(false);

    useEffect(() => {
       // router.replace("/notebooks");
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
            time: "13:00:00",
        });

        console.log(n);
    }

    const create = async () => {
        NotebookController.create("Lorem", "#FF0000", "Icon");
    }

    const findAll = async () => {
        console.log(await NotebookController.findAll());
    }

    const preferences = () => {
        console.log(PreferencesStorage.getConfig());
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

            <Button onPress={preferences}>preferences</Button>
            <Button onPress={notification}>notification</Button>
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

