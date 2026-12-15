import React from "react";
import Text, { type TextProps } from "./Text";
import { useTheme } from "theme/useTheme";
import type { ThemeFontKey } from "theme/themes";

const Title: React.FC<TextProps> = ({
    children,
    style,
    font = "default",
    ...props
}) => {
    const { theme } = useTheme();

    const customFont: ThemeFontKey =
        font === "default" ? "bold" : font;

    return (
        <Text
            style={[
                {
                    color: theme.colors.text.heading,
                    fontSize: theme.text.headingSize,
                    lineHeight: theme.text.headingSize * 1.2,
                },
                style,
            ]}
            font={customFont}
            {...props}
        >
            {children}
        </Text>
    );
};

export default Title;
