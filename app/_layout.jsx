import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import MainLayout from "components/layout/MainLayout";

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

import { initializeDatabase } from "database/migrations";
import { ThemeProvider } from "theme/themeProvider";

export default function RootLayout() {
    const [ready, setReady] = useState(false);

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

    useEffect(() => {
        async function initializeDB() {
            try {
                await initializeDatabase();
                setReady(true);
            } catch (error) {
                console.error("Error inicializando SQLite:", error);
            }
        }

        async function initializeNotifications() {
            
        }


        initializeDB();
        // initializeNotifications();
    }, []);

    if (!ready || !fontsLoaded) {
        return (
            <View style={{ flex: 1, justifyContent: "center" }}>
                <ActivityIndicator />
            </View>
        );
    }

    return (
        <ThemeProvider>
            <MainLayout />
        </ThemeProvider>
    );
}