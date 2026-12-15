import { View, ScrollView, useWindowDimensions, StyleSheet } from 'react-native';
import React, { useEffect, useState } from 'react';

import AppContainer from 'components/layout/AppContainer';
import Line from 'components/layout/Line';
import Title from 'components/Text/Title';
import Text from 'components/Text/Text';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from 'theme/useTheme';

import {
    HourglassCog,
    Moon,
    Palette,
    Sun
} from 'lucide-react-native';
import SegmentedControl from 'components/ui/SegmentedControl';
import { isEmpty } from 'services/utilities';
import PreferencesStorage from 'storage/PreferencesStorage';

const Col = ({ children, label, icon = null }) => {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    const renderIcon = (IconComponent) => {
        if (!IconComponent) {
            return null;
        }

        return (
            <IconComponent
                size={20}
                color={theme.colors.primary}
            />
        );
    };

    const styles = StyleSheet.create({
        button: {
            width: "100%",
            paddingVertical: theme.spacing.sm,

            flexDirection: "column",
            backgroundColor: "transparent",
            gap: theme.spacing.sm,
            outlineWidth: theme.thicknesses.none,
        },

        textAndIcon: {
            flexDirection: "row",
            justifyContent: "flex-start",
            alignItems: "center"
        },

        icon: {
            alignItems: "center",
            justifyContent: "center"
        },

        iconLeft: {
            marginRight: theme.spacing.sm,
        },

        iconRight: {
            marginLeft: theme.spacing.sm,
        },

        text: {
            color: theme.colors.primary,
            fontSize: theme.text.baseSize,
        }
    });

    return (
        <View
            activeOpacity={0.7}
            style={[styles.button]}
        >
            <View
                style={styles.textAndIcon}
            >
                {icon && (
                    <View
                        style={[
                            styles.icon,
                            styles.iconLeft
                        ]}
                    >
                        {renderIcon(icon)}
                    </View>
                )}

                <Text style={[styles.text]}>
                    {label}:
                </Text>
            </View>
            {
                children
            }
        </View>
    );
}

const PreferencesScreen = () => {
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const {
        theme,
        themeName,
        setTheme,
        isConfigLoaded,
    } = useTheme();

    const isMobile = width < 768;

    const themeOptions = [
        { value: "light", label: "Claro", icon: Sun },
        { value: "dark", label: "Oscuro", icon: Moon }
    ];

    const notifyBeforeOptions = [
        { value: 0, label: "En ese momento", shortLabel: "0 min" },
        { value: 15, label: "15 min antes", shortLabel: "15 Min" },
        { value: 30, label: "30 min antes", shortLabel: "30 Min" },
        { value: 60, label: "1 hora antes", shortLabel: "1 H" },
    ];

    const [preferences, setPreferences] = useState({});
    const getReferences = async () => {
        const config = PreferencesStorage.getConfig();
        setPreferences(config);
    }

    useEffect(() => {
        getReferences();
    }, []);

    const setNestedValue = (object, path, value) => {
        const keys = path.split(".");
        const lastKey = keys.pop();

        const target = keys.reduce(
            (obj, key) => obj?.[key],
            object
        );

        if (target) {
            target[lastKey] = value;
        }
    };

    const handleChangePreference = async (key, value) => {
        const prevPreferences = { ...preferences };
        setNestedValue(prevPreferences, key, value);
        PreferencesStorage.setConfig(prevPreferences);
        getReferences();
    }

    const styles = StyleSheet.create({
        content: {
            flexDirection: "column",
            gap: 5
        },

        subtitle: {
            color: theme.colors.primary,
            fontSize: theme.text.subheadingSize,
            fontWeight: "700"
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
                    >Preferencias</Title>

                    <View style={styles.content}>
                        <Text style={styles.subtitle}>General</Text>

                        <Col label="Tema" icon={Palette}>
                            <SegmentedControl
                                options={themeOptions}
                                selectedValue={themeName}
                                onValueChange={setTheme}
                                disabled={!isConfigLoaded}
                            />
                        </Col>

                        <Line 
                            bottom={theme.spacing.md}
                        />

                        <Text style={styles.subtitle}>Tareas</Text>
                        <Col label="Enviar notificación" icon={HourglassCog}>
                            <SegmentedControl
                                options={notifyBeforeOptions}
                                selectedValue={preferences.tasks?.notifyBefore}
                                onValueChange={(value) => handleChangePreference("tasks.notifyBefore", value)}
                                disabled={isEmpty(preferences)}
                            />
                            <Text style={{ fontSize: 14, marginTop: -5 }} variant="secondary">
                                Define cuánto tiempo antes del vencimiento deseas recibir una notificación de expiración.
                            </Text>
                        </Col>

                        <Line />

                    </View>

                </AppContainer>
            </ScrollView>

        </View>
    );
};

export default PreferencesScreen;