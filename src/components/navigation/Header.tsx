import React from "react";
import { View, StyleSheet } from "react-native";
import { router } from "expo-router";
import { ChevronLeft } from "lucide-react-native";

import Title from "components/Text/Title";
import Button from "components/ui/Button";

export interface HeaderProps {
    title?: string;
    handleBack?: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, handleBack }) => {
    const onBack = () => {
        router.back();
    };

    const styles = StyleSheet.create({
        header: {
            width: "100%",
            justifyContent: "flex-start",
            alignItems: "center",
            flexDirection: "row",
            gap: 5,
        },
    });

    return (
        <View style={styles.header}>
            <Button
                variant="ghost"
                icon={ChevronLeft}
                onPress={handleBack || onBack}
                iconSize={25}
            />
            <Title>{title}</Title>
        </View>
    );
};

export default Header;
