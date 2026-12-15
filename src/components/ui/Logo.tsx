import React from "react";
import {
    View,
    Image,
    StyleSheet,
    type StyleProp,
    type ViewStyle,
} from "react-native";

import defaultLogo from "assets/logos/zuli_no_bg.png";
import whiteLogo from "assets/logos/zuli_no_bg_white.png";
import borderedLogo from "assets/logos/zuli.png";

export type LogoVariant = "default" | "white" | "bordered";

export interface LogoProps {
    size?: number;
    variant?: LogoVariant;
    style?: StyleProp<ViewStyle>;
}

const Logo: React.FC<LogoProps> = ({
    size = 22,
    variant = "default",
    style,
}) => {
    const logos: Record<LogoVariant, number> = {
        default: defaultLogo,
        white: whiteLogo,
        bordered: borderedLogo,
    };

    const styles = StyleSheet.create({
        container: {
            width: size,
            height: size,
            alignItems: "center",
            justifyContent: "center",
        },

        image: {
            width: "100%",
            height: "100%",
        },
    });

    const key = variant.toLowerCase() as LogoVariant;

    return (
        <View style={[styles.container, style]}>
            <Image
                source={logos[key] ?? logos.default}
                style={styles.image}
                resizeMode="cover"
            />
        </View>
    );
};

export default Logo;
