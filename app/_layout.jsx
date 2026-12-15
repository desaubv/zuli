import { useEffect, useState } from "react";
import { ActivityIndicator, AppState, Platform, Text, View } from "react-native";
import { useRouter } from "expo-router";

import NotificationService from "services/notifications/notificationService";
import { ThemeProvider } from "theme/themeProvider";
import { Stack } from "expo-router";

import { NavigationItem } from "components/navigation/NavigationBar";
import AppLayout from "components/layout/AppLayout";

import {
    House,
    CircleCheck,
    Calendar,
    UserGroup,
    Pill,
    Notebook,
    Bolt
} from "lucide-react-native";
import { useTheme } from "theme/useTheme";
import {
    Outfit_100Thin,
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
    useFonts
} from "@expo-google-fonts/outfit";
import { GoogleSansCode_400Regular } from "@expo-google-fonts/google-sans-code";
import { DMMono_400Regular } from "@expo-google-fonts/dm-mono";
import { initializeDatabase } from "database/index";

function RenderLayout() {
    const { theme } = useTheme();

    return (
        <AppLayout
            navigation={
                <>
                    <NavigationItem
                        label="Inicio"
                        href="/"
                        icon={House}
                        disabled
                    />

                    <NavigationItem
                        label="Cuadernos"
                        href="/notebooks"
                        icon={Notebook}
                    />

                    <NavigationItem
                        label="Tareas"
                        href="/tasks"
                        icon={CircleCheck}
                        disabled
                    />

                    <NavigationItem
                        label="Calendario"
                        href="/calendar"
                        icon={Calendar}
                        disabled
                    />

                    <NavigationItem
                        label="Reuniones"
                        href="/meetings"
                        icon={UserGroup}
                        disabled
                    />

                    <NavigationItem
                        label="Medicamentos"
                        href="/medications"
                        icon={Pill}
                        disabled
                    />

                    <NavigationItem
                        label="Preferencias"
                        href="/preferences"
                        icon={Bolt}
                    />
                </>
            }
        >
            <Stack
                screenOptions={{
                    animation: "none", // None
                    headerShown: false,
                    contentStyle: {
                        backgroundColor: theme.colors.background
                    }
                }}
            />

        </AppLayout>
    );
}

export default function RootLayout() {
    const router = useRouter();

    const [fontsLoaded] = useFonts({
        "Outfil-Thin": Outfit_100Thin,
        "Outfil-Regular": Outfit_400Regular,
        "Outfil-Medium": Outfit_500Medium,
        "Outfil-SemiBold": Outfit_600SemiBold,
        "Outfil-Bold": Outfit_700Bold,
        "Outfil-ExtraBold": Outfit_800ExtraBold,

        "DM-Mono": DMMono_400Regular,

        "Google-Sans-Code": GoogleSansCode_400Regular
    })

    // DATABASE
    // DATABASE
    const [ready, setReady] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        async function init() {
            if (Platform.OS === "web" && typeof window !== "undefined" && !window.crossOriginIsolated) {
                if ("serviceWorker" in navigator) {
                    const reg = await navigator.serviceWorker.register("/coi-serviceworker.js");

                    // Si aún no controla la página, recargar una vez para aplicar COOP/COEP
                    if (!navigator.serviceWorker.controller) {
                        const sw = reg.installing || reg.waiting || reg.active;
                        if (sw && sw.state !== "activated") {
                            await new Promise((resolve) => {
                                sw.addEventListener("statechange", () => {
                                    if (sw.state === "activated") resolve();
                                });
                            });
                        }
                        window.location.reload();
                        return;
                    }
                }
            }

            await initializeDatabase();
            if (!cancelled) setReady(true);
        }

        init().catch((err) => {
            console.log(err);
            if (!cancelled) setError(err);
        });

        return () => {
            cancelled = true;
        };
    }, []);

    // NOTIFICATIONS
    // useEffect(() => {
    //     async function setupNotifications() {
    //         await NotificationService.initNotifications({
    //             onNavigate: (route, payload) => {
    //                 router.push({ pathname: route, params: payload });
    //             },
    //         });
    //     }

    //     setupNotifications();

    //     const subscription = AppState.addEventListener("change", (state) => {
    //         if (state === "active") {
    //             NotificationService.syncAllNotifications();
    //         }
    //     });

    //     return () => subscription.remove();
    // }, [router]);

    if (error) {
        return (
            <View>
                <Text>Error al iniciar la base de datos</Text>
            </View>
        );
    }

    if (!ready || !fontsLoaded) {
        return (
            <View style={{ flex: 1, justifyContent: "center" }}>
                <ActivityIndicator />
            </View>
        );
    }

    return (
        <ThemeProvider>
            <RenderLayout />
        </ThemeProvider>
    );
}